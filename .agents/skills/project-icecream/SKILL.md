---
name: project-icecream
description: A brief details about Icecream, an e-commerce project
---

# Overview Info

- Domain: e-commerce
- Repository url: https://github.com/sandangt/icecream
- Demo website: https://icecream.sanlasb.zone
- This application is deployed into San Lab's k8s cluster in zone 3

# Architecture

- Check image `./assets/architecture.png`, `./assets/project-overview-diagram.png` to understand overall architecture
- Check image `./assets/observability-architecture.png` to understand observability

# Brief details

- Application written by nextJS 15.x and spring boot 3.5.x.
- Frontend written by NextJS 15.x, notice that NextJS is strongly server side rendering and static site generating, also using NextAuth to integrate with Keycloak for SSO feature.
	- Name `storefront`
- Multiple backend services all written by spring boot 3.5.x and has their own databases including:
    - `codex`:
    - Notice that this is me naming the spring boot application, nothing related to actual `codex` app in the community (if any). Doesn't have database
    - Description: central configuration for all backend services.
    - `consul`:
    - Notice that this is me naming the spring boot application, nothing related to actual `consul` app in the market (if any). Use postgresql
    - Description: user's transactional service.
    - `memoir`:
    - Notice that this is me naming the spring boot application, nothing related to actual `memoir` app in the community (if any). Use postgresql
    - Description: user audit log service.
    - `echo`:
    - Notice that this is me naming the spring boot application, nothing related to actual `echo` app in the market (if any). Use mongodb
    - Description: asynchronous notification service (sending emails, UI's bell notification).
    - `chronos`:
    - Notice that this is me naming the spring boot application, nothing related to actual `chronos` app in the market (if any). Use mongodb
    - Description: scheduler service.
    - `conflux`:
    - Notice that this is me naming the spring boot application, nothing related to actual `conflux` app in the market (if any). Doesn't have database
    - Description: data enrichment service.
- All backend services send request to `codex` service and get response via http REST
- backend services communicate synchronously with each other via `rsocket`
- Authenticating and authorizing (Oauth2.0 and OIDC) with keycloak. Using postgresql
- Redis as centralized cache.
- RabbitMQ as task queue.
- Elasticsearch as search engine. sync with some postgres databases via kafka-connect and debezium.
- Kafka as log queue to (audit log event will be published to kafka and specific backend service will listen and consume).
- Garage as object storage.
- I haven't implemented `horus`
- The whole system is deployed into San lab's self-hosted k8s-cluster (using talos linux)
