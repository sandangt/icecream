<p align="center">
  <img src="readme-assets/icecream-logo.svg" alt="Icecream" width="480">
</p>

<h1 align="center">Icecream</h1>

<p align="center">
  A not-so-monolithic e-commerce system: a Next.js storefront, six Spring Boot services, and the Helm charts that run it on Kubernetes.
</p>

<p align="center">
  <a href="https://icecream.sanlab.zone">Live demo</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#running-locally">Run locally</a> ·
  <a href="#deploying-to-kubernetes">Deploy</a>
</p>

---

Icecream is an online shop. A visitor can browse and search products, filter them by category, price and date, and open a product page. After signing in through Keycloak, a customer can keep a cart, save delivery addresses, check out, and pay through a mock card gateway. Each checkout and payment sends an email, and a successful payment also lights up a live bell notification in the storefront.

The demo runs on a self-hosted Kubernetes cluster (Talos Linux, five nodes) in my home lab. Its catalog is generated test data, so product names and descriptions are placeholder text.

## Contents

- [Contents](#contents)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [How the services talk](#how-the-services-talk)
- [Following one order](#following-one-order)
- [Product search through change data capture](#product-search-through-change-data-capture)
- [Sign-in and security](#sign-in-and-security)
- [Observability](#observability)
- [Repository layout](#repository-layout)
- [Running locally](#running-locally)
- [Deploying to Kubernetes](#deploying-to-kubernetes)
- [CI](#ci)
- [Not done yet](#not-done-yet)
- [License](#license)

## Tech stack

| Area          | Technology                                                                              |
| ------------- | --------------------------------------------------------------------------------------- |
| Storefront    | Next.js 15, React 19, NextAuth v5, TanStack Query, Zustand, React Hook Form, Zod, Tailwind CSS |
| Backend       | Java 25, Spring Boot 3.5, Spring Cloud 2025.0 (Config, Stream), RSocket, MapStruct      |
| Databases     | PostgreSQL 16.8, MongoDB 8.0, Redis 8.8, Elasticsearch 8.19                             |
| Messaging     | RabbitMQ 4.3, Kafka (Confluent 7.8), Debezium 2.7                                       |
| Storage       | Garage 2.4 (S3-compatible object storage)                                               |
| Identity      | Keycloak, with a custom realm and login theme                                           |
| Observability | OpenTelemetry, Prometheus 3.8, Mimir 2.17, Loki, Tempo 2.8, Grafana 12.3                |
| Gateway       | Apache APISIX 3.19 on the Kubernetes Gateway API                                        |
| Deployment    | Helm, Task, Devbox, Talos Linux, MetalLB                                                |
| Dev mail      | Mailpit                                                                                 |

## Architecture

![Icecream architecture: the storefront, six Spring Boot services and the shared platform](readme-assets/architecture.svg)

Each service has one job and owns its own data:

| Service   | Job                                                                         | Data store |
| --------- | --------------------------------------------------------------------------- | ---------- |
| `consul`  | Transactional core: products, categories, carts, orders, customers, uploads | PostgreSQL |
| `codex`   | Central configuration: a Spring Cloud Config Server for the other services  | none       |
| `memoir`  | Audit log of what users did                                                 | PostgreSQL |
| `echo`    | Notifications: emails, and live bell messages over WebSocket                | MongoDB    |
| `chronos` | Background jobs, such as deleting old files from object storage             | MongoDB    |
| `conflux` | Builds the product search documents from database change events             | none       |

The service names are internal names. They are not related to other products with the same names.

Every service imports its settings from `codex` when it starts (`spring.config.import: configserver:...`). The per-service files live in [`icecream-system/codex/src/main/resources/config`](icecream-system/codex/src/main/resources/config), so the configuration of the whole backend sits in one folder. Shared DTOs, constants and helpers live in the `fundamentum` library module.

## How the services talk

Calls that need an answer go over REST or RSocket. Work that can happen later goes through a broker: RabbitMQ is the task queue, and Kafka carries the audit log events and the database change stream.

| From         | To        | How                  | What for                                                     |
| ------------ | --------- | -------------------- | ------------------------------------------------------------ |
| `storefront` | `consul`  | REST via APISIX       | Catalog, cart, checkout, profile                             |
| `storefront` | `echo`    | STOMP over WebSocket via APISIX | Live bell notifications                                      |
| `conflux`    | `consul`  | RSocket              | Fetch a product with its categories and images               |
| `consul`     | `memoir`  | RSocket              | Read the latest audit log entries                            |
| `consul`     | `memoir`  | Kafka                | `icecream.consul.audit-log`                                  |
| `consul`     | `echo`    | RabbitMQ             | `icecream.consul.checkout.notify`, `icecream.consul.payment.notify` |
| `consul`     | `chronos` | RabbitMQ             | `icecream.consul.media.delete-image`: delete a replaced avatar file |

## Following one order

This is a card payment. Cash-on-delivery orders skip the payment steps.

```mermaid
sequenceDiagram
    participant S as storefront
    participant C as consul
    participant P as icecream-payment
    participant Q as RabbitMQ
    participant E as echo
    S->>C: POST order (Keycloak access token)
    C->>C: save order: ACCEPTED, payment PENDING
    C->>P: create invoice (amount, webhook URL)
    P-->>C: payment page URL
    C->>Q: checkout notification
    C-->>S: payment page URL
    Q->>E: checkout notification
    E->>E: send checkout email
    S->>P: customer pays
    P->>C: webhook: payment done
    C->>C: mark order PAID
    C->>Q: payment notification
    Q->>E: payment notification
    E->>E: send payment email, save bell message
    E-->>S: bell message over WebSocket
```

`icecream-payment` is a mock card gateway ([acquiremock](https://github.com/sandangt/acquiremock), included as a submodule). It hosts a payment page and calls the webhook when the customer pays. Emails go to Mailpit, so no real mail leaves the system.

## Product search through change data capture

`consul` writes products to PostgreSQL and never writes to Elasticsearch. The search index follows the database instead:

```mermaid
flowchart LR
    pg[("PostgreSQL<br/>consul DB")] -->|Debezium source| k1["Kafka<br/>icecream.consul.*"]
    k1 --> cf["conflux"]
    cf -->|RSocket| cs["consul"]
    cf --> k2["Kafka<br/>icecream.conflux.enriched.product"]
    k2 -->|Elasticsearch sink| es[("Elasticsearch<br/>product index")]
```

1. A Debezium connector reads the PostgreSQL write-ahead log for `product`, `category`, `image`, `product_category` and `product_image`, and publishes each change to its own Kafka topic.
2. `conflux` consumes those topics. A change to any of them affects a product, so `conflux` asks `consul` over RSocket for that product with its categories and images, and builds one complete search document.
3. `conflux` publishes the document to `icecream.conflux.enriched.product`.
4. An Elasticsearch sink connector upserts it into the `product` index, keyed by product ID.

Writes in `consul` never wait for the search index. The source connector takes a fresh snapshot each time it starts, so the index can be filled again from the database. The connector configs are in [`icecream-deployment/infras/debezium/files`](icecream-deployment/infras/debezium/files).

Product detail reads go through a Redis cache with a 15-minute time-to-live, and cached values are compressed.

## Sign-in and security

Keycloak is the identity provider, with its own realm, a custom login theme ([`icecream-system/identity`](icecream-system/identity)), and two clients: one for the storefront and one for the backoffice. The storefront signs users in with NextAuth, and every request to `consul` carries the Keycloak access token. `consul` and `echo` validate that token as OAuth 2.0 resource servers, and `echo` also checks it when a browser opens the WebSocket. Internal callers such as health probes use an API key instead.

## Observability

![Observability: OpenTelemetry agents send to one collector, which exports to Prometheus, Loki and Tempo; Prometheus remote-writes to Mimir; Mimir, Loki and Tempo store data in Garage; Grafana queries them](readme-assets/observability.svg)

- Each Spring Boot service runs with the OpenTelemetry Java agent ([`icecream-system/java-packages`](icecream-system/java-packages)) and reports as `icecream-<service>`, for example `icecream-consul`. The storefront uses `@vercel/otel` and reports as `icecream-storefront`.
- One OpenTelemetry Collector receives everything over OTLP. It sends metrics to Prometheus, logs to Loki and traces to Tempo.
- Prometheus remote-writes metrics to Mimir for long-term storage.
- Mimir, Loki and Tempo each keep their data in their own Garage bucket (`icecream-metrics`, `icecream-logs`, `icecream-traces`).
- Grafana queries Mimir, Loki and Tempo.

## Repository layout

```text
icecream/
├── icecream-system/          Spring Boot services (Maven multi-module)
│   ├── codex/                config server, and the config of every service
│   ├── consul/               transactional core
│   ├── conflux/              search enrichment
│   ├── memoir/               audit log
│   ├── echo/                 notifications
│   ├── chronos/              background jobs
│   ├── fundamentum/          shared library
│   ├── horus/                backoffice (early sketch)
│   ├── identity/             Keycloak realm and theme
│   ├── java-packages/        OpenTelemetry Java agent
│   └── dev-composes/         Docker Compose stack for local development
├── icecream-ui/storefront/   Next.js storefront
├── icecream-image/           Dockerfiles for infrastructure images
├── icecream-deployment/      Helm charts and per-environment values
│   ├── apps/                 backend-service chart (shared), storefront chart
│   ├── infras/               one chart per infrastructure component
│   └── environments/         develop, staging, production values
├── icecream-document/        architecture source (draw.io) and notes
├── .github/workflows/        image build workflows
├── Taskfile.yml              entry point for namespace and deployment tasks
└── .env.template             every setting the system needs
```

## Running locally

**Prerequisites:** Docker with Compose, JDK 25, Maven, Node.js with pnpm. Clone with submodules, because the payment mock is one:

```bash
git clone --recurse-submodules https://github.com/sandangt/icecream.git
cd icecream
cp .env.template .env            # then fill in passwords and secrets
```

**1. Start the infrastructure** (PostgreSQL, MongoDB, Redis, RabbitMQ, Kafka, Debezium, Elasticsearch, Garage, Keycloak, the payment mock, Mailpit and the observability stack):

```bash
docker compose --env-file .env -f icecream-system/dev-composes/compose.yml up -d
```

**2. Start the services.** The services read their settings from environment variables, so load `.env` into the shell first. Start `codex` first, because the others import their configuration from it:

```bash
set -a; source .env; set +a
cd icecream-system
mvn -pl codex spring-boot:run
mvn -pl consul -am spring-boot:run -Dspring-boot.run.profiles=dev
# then memoir, echo, chronos and conflux the same way
```

**3. Start the storefront:**

```bash
cd icecream-ui/storefront
pnpm install
pnpm dev                          # listens on STOREFRONT_PORT (34000 by default)
```

| Default port | What                    |
| ------------ | ----------------------- |
| `34000`      | storefront              |
| `32001`      | `consul`                |
| `32010`      | `codex`                 |

## Deploying to Kubernetes

The deployment uses two namespaces:

- `icecream-public` holds what the internet can reach: the storefront, Keycloak, the payment page, and a public APISIX gateway.
- `icecream-internal` holds the six services, the databases, the brokers and the observability stack, behind an internal APISIX gateway.

Every component has its own Helm chart in [`icecream-deployment`](icecream-deployment). The six Spring Boot services share one `backend-service` chart, with HTTP and RSocket ports, startup, liveness and readiness probes on Spring Boot Actuator, and optional autoscaling.

The tools (`kubectl`, `helm`, `task`, `talosctl`, `k9s`) are pinned in `devbox.json`. With a kubeconfig for your cluster:

```bash
devbox shell
cp .env.template .env             # fill in values for the target cluster
task deployment-a-z
```

`deployment-a-z` recreates both namespaces, creates the `icecream-credentials` Secret and `icecream-configmaps` ConfigMap in each from `.env`, pulls chart dependencies, installs the infrastructure, then installs the apps. Values for each environment live under `icecream-deployment/environments/`. Other useful tasks:

```bash
task --list                       # every available task
task getall                       # list resources in both namespaces
```

The public gateway is a `LoadBalancer` service. On bare metal, MetalLB gives it an address, and a reverse proxy in front of the cluster (HAProxy on pfSense in my lab) ends TLS and forwards each public hostname to it.

## CI

Each service has a GitHub Actions workflow in [`.github/workflows`](.github/workflows), started by hand for `DEV`, `STAG` or `PROD`. It calls a shared template (`build-spring-boot-app.yaml` or `build-nextjs-app.yaml`) that builds the module and pushes the image to GitHub Container Registry, tagged with the commit SHA, branch and version.

## Not done yet

- **`horus`, the backoffice.** It is planned as an internal admin app for staff. Its Keycloak client exists; the code is an early sketch.
- **Staging and production.** The charts and workflows accept them, but only the `develop` values are written.

## License

[MIT](LICENSE)
