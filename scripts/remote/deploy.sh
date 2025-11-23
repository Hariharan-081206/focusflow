#!/usr/bin/env bash
set -euo pipefail

# deploy.sh
# Usage (from CI/SSH):
#   deploy.sh <IMAGE_TAG> <CI_REGISTRY> <CI_REGISTRY_USER> <CI_REGISTRY_PASSWORD> <DEPLOY_DIR>
#
# Example:
#   bash deploy.sh 1a2b3c registry.gitlab.com harivisu06 $CI_REGISTRY_PASSWORD /srv/focusflow
#
# Behavior:
# - ensures deploy dir exists
# - writes an env file if ENV_PRODUCTION_CONTENT is present in the environment (CI may echo it first)
# - logs in to registry if credentials provided
# - chooses docker compose binary (prefers 'docker compose', falls back to 'docker-compose')
# - does a docker pull for images referenced in docker-compose.prod.yml (replacing ${IMAGE_TAG})
# - does docker compose up -d --remove-orphans
# - optional image prune to reclaim space (commented by default)

IMAGE_TAG=${1:-latest}
CI_REGISTRY=${2:-registry.gitlab.com}
CI_REGISTRY_USER=${3:-}
CI_REGISTRY_PASSWORD=${4:-}
DEPLOY_DIR=${5:-/srv/focusflow}

COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE=".env.production"

log() { printf '\n[deploy] %s\n' "$*"; }

# Ensure deploy dir exists
if [ ! -d "$DEPLOY_DIR" ]; then
  log "Creating deploy directory: $DEPLOY_DIR"
  mkdir -p "$DEPLOY_DIR"
  # restrict permissions
  chmod 750 "$DEPLOY_DIR"
fi

cd "$DEPLOY_DIR"

# If the CI passed ENV_PRODUCTION_CONTENT as an environment variable, write it to .env.production
# Note: CI may have already uploaded .env.production; this only overwrites if ENV_PRODUCTION_CONTENT is provided.
if [ -n "${ENV_PRODUCTION_CONTENT:-}" ]; then
  log "Writing ENV_PRODUCTION_CONTENT to $DEPLOY_DIR/$ENV_FILE"
  printf '%s' "$ENV_PRODUCTION_CONTENT" > "$DEPLOY_DIR/$ENV_FILE"
  chmod 640 "$DEPLOY_DIR/$ENV_FILE"
fi

# Confirm compose file exists
if [ ! -f "$COMPOSE_FILE" ]; then
  log "ERROR: Compose file '$COMPOSE_FILE' not found in $DEPLOY_DIR"
  log "List of files in $DEPLOY_DIR:"
  ls -la "$DEPLOY_DIR" || true
  exit 2
fi

# Detect docker compose command
COMPOSE_CMD=""
if command -v docker >/dev/null 2>&1; then
  # prefer plugin style if available
  if docker compose version >/dev/null 2>&1; then
    COMPOSE_CMD="docker compose -f $COMPOSE_FILE"
  elif command -v docker-compose >/dev/null 2>&1; then
    COMPOSE_CMD="docker-compose -f $COMPOSE_FILE"
  else
    # fall back to docker run of compose (rare)
    COMPOSE_CMD="docker-compose -f $COMPOSE_FILE"
  fi
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE_CMD="docker-compose -f $COMPOSE_FILE"
else
  log "ERROR: neither 'docker' nor 'docker-compose' are available on this host."
  exit 3
fi

log "Using compose command: $COMPOSE_CMD"

# Export IMAGE_TAG for in-file variable substitution in compose (if compose file uses ${IMAGE_TAG})
export IMAGE_TAG

# (Optional) Registry login if credentials provided
if [ -n "$CI_REGISTRY_USER" ] && [ -n "$CI_REGISTRY_PASSWORD" ]; then
  log "Logging into registry $CI_REGISTRY as $CI_REGISTRY_USER"
  echo "$CI_REGISTRY_PASSWORD" | docker login -u "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
else
  log "No registry credentials provided — assuming images are public or server already has access."
fi

# Attempt to pull images referenced in compose. This relies on compose's pull or Docker CLI.
log "Pulling images referenced by $COMPOSE_FILE (IMAGE_TAG=${IMAGE_TAG})"
# Use compose pull where available, otherwise attempt manual pulls by parsing the compose file.
if $COMPOSE_CMD pull --ignore-pull-failures; then
  log "Compose pull completed (ignore pull failures allowed)."
else
  log "Compose pull command returned non-zero; continuing to docker compose up which will try to pull as needed."
fi

# Start/recreate containers
log "Starting containers (up -d --remove-orphans)"
$COMPOSE_CMD up -d --remove-orphans

# Wait a moment and show status
sleep 2
log "Showing docker compose ps:"
$COMPOSE_CMD ps

# Optional: prune unused images (uncomment to enable)
# log "Pruning unused images to free disk space (docker image prune -f)"
# docker image prune -af || true

log "Deploy finished successfully for IMAGE_TAG=${IMAGE_TAG}"
exit 0
