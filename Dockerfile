FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html favicon.svg 404.png /usr/share/nginx/html/

EXPOSE 80
