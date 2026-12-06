#!/bin/sh
set -eu

IMAGE="${1:?usage: deploy-web.sh <image>}"
ENV_DIR="/opt/flash-voucher-hunter"
NET="fvh-net"
CONTAINER="fvh-web"

if [ -f "$ENV_DIR/.env" ]; then
  set -a
  . "$ENV_DIR/.env"
  set +a
fi
WEB_HOST_PORT="${WEB_HOST_PORT:-8080}"

run_container() {
  docker run -d --name "$CONTAINER" \
    --restart unless-stopped \
    --network "$NET" \
    --env-file "$ENV_DIR/.env" \
    -p "127.0.0.1:${WEB_HOST_PORT}:8080" \
    "$1"
}

wait_healthy() {
  i=0
  while [ "$i" -lt 30 ]; do
    status="$(docker inspect -f '{{.State.Health.Status}}' "$CONTAINER" 2>/dev/null || echo starting)"
    if [ "$status" = "healthy" ]; then
      return 0
    fi
    i=$((i + 1))
    sleep 2
  done
  return 1
}

mkdir -p "$ENV_DIR"
docker network create "$NET" 2>/dev/null || true

docker pull "$IMAGE"

if docker inspect "$CONTAINER" >/dev/null 2>&1; then
  docker tag "$(docker inspect -f '{{.Image}}' "$CONTAINER")" "$CONTAINER:rollback" 2>/dev/null || true
  docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
fi

run_container "$IMAGE"

if ! wait_healthy; then
  echo "deploy failed: $CONTAINER unhealthy, rolling back" >&2
  docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
  if docker image inspect "$CONTAINER:rollback" >/dev/null 2>&1; then
    run_container "$CONTAINER:rollback"
    if wait_healthy; then
      echo "rollback successful" >&2
    else
      echo "rollback also failed: manual intervention required" >&2
    fi
  fi
  exit 1
fi

docker image prune -af --filter "until=72h" >/dev/null 2>&1 || true
echo "deployed $IMAGE"
