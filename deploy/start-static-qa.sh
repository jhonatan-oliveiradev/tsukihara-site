#!/usr/bin/env bash
set -euo pipefail
test -f out/index.html
test -f out/remember.html
test -f out/404.html
docker run -d --name nx-static-visual-qa -p 127.0.0.1:3000:8080 \
  --mount "type=bind,source=$PWD/out,target=/usr/share/nginx/html,readonly" \
  --mount "type=bind,source=$PWD/deploy/nginx.conf,target=/etc/nginx/conf.d/default.conf,readonly" \
  nginxinc/nginx-unprivileged:alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e
for attempt in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/healthz && curl -fsS http://127.0.0.1:3000/ >/dev/null; then
    curl -fsS http://127.0.0.1:3000/remember >/dev/null
    exit 0
  fi
  sleep 1
done
docker logs nx-static-visual-qa
exit 1
