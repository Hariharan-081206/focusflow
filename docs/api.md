# API Reference (minimal)

## Health
GET /health
Response:
{ ok: true, now: 123456789 }

## Rooms
GET /rooms/:roomId
- Fetch or create room state

POST /rooms/:roomId
- Update room state (payload: partial room state object)
