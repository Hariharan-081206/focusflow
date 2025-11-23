# FocusFlow Architecture

High level components:
- Frontend (React SPA) served via nginx or static hosting.
- Backend (Node.js + Express + Socket.IO) — provides API + realtime.
- MongoDB — persistence for room states, users.
- Redis — pub/sub and ephemeral state for socket scaling.
- Kubernetes (optional) or Docker Compose for hosting.

Socket flow:
- Clients connect to backend via Socket.IO.
- Rooms use `room:<roomId>` naming.
- Redis adapter is used for horizontal scaling.

CI/CD:
- GitLab CI handles lint/test/build -> push images -> deploy.
- Review apps per MR (ephemeral) using helm.
