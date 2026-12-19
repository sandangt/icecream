# ConfigMap and Secret existing name:
- `config.existingConfigMap`: icecream-configmaps
- `auth.existingSecret`: icecream-credentials

# `config.existingConfigMap` required fields:
```env
CONSUL_PORT=32001
```

# `auth.existingSecret` required fields:
```env
CONSUL_API_KEY_0=...
```

The image is plain `nginx:1.29-alpine`. The server block is rendered into a ConfigMap and mounted as
`/etc/nginx/templates/default.conf.template`; the image entrypoint substitutes `CONSUL_HOST`, `CONSUL_PORT`
and `CONSUL_API_KEY` at start-up. Listens on `8081` and proxies `POST /console/webhook/mail` to Consul.
