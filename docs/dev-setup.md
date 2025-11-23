# Developer Setup

1. Install Node.js v18+ and Docker.
2. Copy .env.example -> .env
3. Start local stack:
   ```bash
   docker-compose up --build
4.Backend dev:
    cd backend
    npm install
    npm run dev
5.Frontend dev:
    cd frontend
    npm install
    npm run dev

---

### `/docs/runbooks/backup-restore.md`
```md
# Backup & Restore (quick)

## MongoDB (local)
Create dump:

