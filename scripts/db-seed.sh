#!/usr/bin/env bash
# Connects to local mongo container and inserts sample data.
set -euo pipefail
MONGO_URI=${1:-"mongodb://localhost:27017/focusflow"}

cat <<'JS' | mongo "$MONGO_URI"
db.rooms.insertOne({ roomId: "demo1", mode: "work", durationSec: 1500, isRunning: false, createdAt: new Date() })
print("Seed complete")
JS
