FROM nginx:stable-alpine

RUN rm /etc/nginx/conf.d/default.conf

# Na subida, o nginx troca as ${VARIAVEIS} do template pelo valor do ambiente
COPY ./docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
