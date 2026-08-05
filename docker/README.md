# PlayNexus Foundry — Docker

Containerized deployment for PlayNexus Foundry.

## Build and run

```bash
docker build -f docker/Dockerfile -t playnexus-foundry .
docker run -p 8080:80 playnexus-foundry
```

## Compose

```bash
docker compose -f docker/docker-compose.yml up -d
```

## Images

| Image                      | Contents                               |
| -------------------------- | -------------------------------------- |
| `playnexus/foundry:latest` | nginx serving the built `dist/` bundle |

## Notes

- The container serves static assets only; the app itself is fully client-side.
- Security headers (nosniff, frame deny, referrer policy) are set in `docker/nginx.conf`.
- A healthcheck verifies the server responds on `/`.
