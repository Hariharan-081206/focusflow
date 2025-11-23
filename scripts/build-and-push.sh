#!/usr/bin/env bash
set -euo pipefail
IMAGE=${CI_REGISTRY_IMAGE:-"registry.gitlab.com/harivisu06/focusflow"}

if [ -z "$CI_REGISTRY_USER" ]; then
  echo "CI_REGISTRY_USER not set — exporting from local env for test"
fi

TAG=${1:-latest}
echo "Building backend..."
docker build -t $IMAGE/backend:$TAG -f backend/Dockerfile backend
echo "Building frontend..."
docker build -t $IMAGE/frontend:$TAG -f frontend/Dockerfile frontend

echo "Pushing images..."
docker push $IMAGE/backend:$TAG
docker push $IMAGE/frontend:$TAG
