FROM nginx:1.29-alpine

RUN apk add --no-cache gettext

COPY nginx.conf /etc/nginx/templates/nginx.conf.template

ENV NGINX_ENVSUBST_TEMPLATE_DIR=/etc/nginx/templates
ENV NGINX_ENVSUBST_TEMPLATE_SUFFIX=.template
ENV NGINX_ENVSUBST_OUTPUT_DIR=/etc/nginx
ENV NGINX_ENVSUBST_FILTER=CONSUL_PORT|CONSUL_API_KEY

CMD ["nginx", "-g", "daemon off;"]
