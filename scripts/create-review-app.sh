#!/usr/bin/env bash
# Simple helm upgrade/install wrapper for review apps
set -euo pipefail
RELEASE=${1:-focusflow-review}
NAMESPACE=${2:-review}
IMAGE_TAG=${3:-latest}

if ! command -v helm >/dev/null 2>&1; then
  echo "helm not found"
  exit 1
fi

helm upgrade --install $RELEASE infra/helm-charts/focusflow \
  --namespace $NAMESPACE \
  --create-namespace \
  --set image.backend.tag=$IMAGE_TAG \
  --set image.frontend.tag=$IMAGE_TAG \
  --wait
