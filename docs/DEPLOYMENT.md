# Deployment Guide

PlayNexus Foundry is a static, client-only application. It can be deployed anywhere that serves static files.

## Build

```bash
npm install
npm run build
```

The production bundle is written to `dist/`.

## Option 1 — Docker

### Build and run with Docker

```bash
docker build -f docker/Dockerfile -t playnexus-foundry .
docker run -p 8080:80 playnexus-foundry
```

Open [http://localhost:8080](http://localhost:8080).

### Docker Compose

```bash
docker compose -f docker/docker-compose.yml up -d
```

## Option 2 — Static hosting (Vercel, Netlify, GitHub Pages, S3, nginx, etc.)

Upload the contents of `dist/` to your hosting provider. Because the app uses a **hash router** (`#/forge`), no server-side route rewrites are required.

Example nginx snippet:

```nginx
server {
    listen 80;
    server_name foundry.example.com;
    root /var/www/playnexus-foundry;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript image/svg+xml;
}
```

## Environment

The application requires no server-side environment variables. There is no backend, database, or API key.

| Variable | Required | Description                      |
| -------- | -------- | -------------------------------- |
| —        | No       | None — fully static and offline. |

## Verifying a deployment

1. Load the site and confirm the dashboard renders.
2. Create a forge, validate it, and export all four formats.
3. Reload the page and confirm the forge is still present in **Recent forges**.
4. Open `/#/diagnostics` and confirm all checks pass.

## Health

Because there is no server, uptime monitoring only needs to check that the origin returns `200` for `/` and that assets load. A standard HTTP(S) monitor against the deployment URL is sufficient.

## Updating

Rebuild and redeploy the `dist/` output. Data lives in each visitor's browser and is unaffected by deployments.
