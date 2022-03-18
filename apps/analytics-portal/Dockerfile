FROM nginx

WORKDIR /etc/nginx

## Remove default nginx website
RUN rm -rf /usr/share/nginx/html/*

COPY . /var/www

RUN chown -R nginx:nginx /var/www

## Copy our default nginx config
COPY ./nginx.conf /etc/nginx/conf.d/default.conf
