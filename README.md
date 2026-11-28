# malaber.de — 404

Minimal static full-screen page served by Nginx. The site displays an upscaled version of [4041.jpg](4041.jpg), with a custom neon-eye favicon and browser title `404`.

The image fits inside the browser window using CSS `object-fit: contain` without cropping. All page requests, including `/`, return HTTP 404 with the same custom page. The JPEG and favicon are served with HTTP 200.

## Local build

```sh
docker build -t malaber-404 .
docker run --rm -p 8080:80 malaber-404
```

Open http://localhost:8080 (the page intentionally returns HTTP 404).

Check the response codes:

```sh
curl -I http://localhost:8080/              # 404
curl -I http://localhost:8080/missing/path  # 404
curl -I http://localhost:8080/index.html    # 404
curl -I http://localhost:8080/4041.jpg      # 200
curl -I http://localhost:8080/favicon.svg   # 200
```

## GitHub Actions / GHCR

Pull requests to `main` run a Docker build without publishing.

Every push to `main` builds and publishes:

- `ghcr.io/malaber/malaber.de:latest`
- `ghcr.io/malaber/malaber.de:sha-<commit>`

The workflow uses the built-in `GITHUB_TOKEN` (no additional secret required). GitHub Actions must have permission to publish packages. To pull the image without authenticating, make its GHCR package **Public** after the first successful publish.

## Deployment

```sh
docker compose pull
docker compose up -d
```

The included [compose.yaml](compose.yaml) publishes Nginx on host port 8080. Point your reverse proxy at port 8080, or adapt the port/Traefik labels as needed.

The original 625 × 350 `4041.jpg` stays at the repository root. A separate Docker build stage uses ImageMagick with Lanczos resampling and mild sharpening to generate a 7680 × 4301 JPEG (8K width, original aspect ratio). The build verifies the output dimensions and copies only the generated JPEG into the final Nginx image. This is conventional interpolation, not AI super-resolution or native 8K detail.
