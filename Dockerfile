FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html favicon.svg /usr/share/nginx/html/
COPY 4041-8k.jpg /usr/share/nginx/html/4041.jpg

EXPOSE 80
