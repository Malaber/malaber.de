FROM alpine:3.22 AS upscale

RUN apk add --no-cache imagemagick imagemagick-jpeg
COPY 4041.jpg /src/4041.jpg
# Keep the original aspect ratio; generate the 8K-width asset only at build time.
RUN mkdir -p /out \
    && magick /src/4041.jpg -auto-orient -filter Lanczos -resize 7680x \
        -unsharp 0x1+0.6+0.02 -strip -sampling-factor 4:4:4 -quality 92 /out/4041.jpg \
    && test "$(magick identify -format '%wx%h' /out/4041.jpg)" = "7680x4301"

FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html favicon.svg /usr/share/nginx/html/
COPY --from=upscale /out/4041.jpg /usr/share/nginx/html/4041.jpg

EXPOSE 80
