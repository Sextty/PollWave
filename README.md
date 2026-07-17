# PollWave — Live Polls

Create polls and watch votes update **in real time** across every open browser.
Votes persist in PostgreSQL; live tallies fan out over Redis pub/sub to all
connected WebSocket clients — so it works even across multiple server instances.

![stack](https://img.shields.io/badge/stack-Next.js%20·%20WebSockets%20·%20Redis%20·%20PostgreSQL-6366f1)

**▶ [Try the live demo](https://portfoliowassim.vercel.app/demo/pollwave)** — runs right in your browser, no setup.

## Features

- 🗳️ Create polls with 2+ options
- 🔒 **One vote per poll** per browser (your choice stays highlighted), 🔗 copy-share links, poll delete
- ⚡ **Real-time results** — vote in one tab, watch bars move in another
- 🔗 Redis pub/sub fan-out (horizontally scalable, not tied to one instance)
- 💾 Votes/options/polls persisted in PostgreSQL
- 🌱 Sample polls seeded on first boot

## Stack

| Tier | Tech |
|------|------|
| App | **Next.js** (custom server in `server.js`) |
| Realtime | native **WebSockets** (`ws`) |
| Fan-out | **Redis** pub/sub |
| DB | **PostgreSQL** (`pg`) |
| Runtime | Docker Compose |

## Quickstart

```bash
docker compose up --build
```

Open **http://localhost:3000** in two windows, vote in one, and watch the other
update instantly.

## Local development

```bash
npm install
# needs Postgres + Redis reachable (e.g. via the compose services):
DATABASE_URL=postgresql://pollwave:pollwave@localhost:5432/pollwave \
REDIS_URL=redis://localhost:6379 npm run dev
```

## How real-time works

```
vote → POST /api/polls/:id/vote → INSERT into Postgres
     → publish tallies to Redis "poll-updates"
Redis → server.js subscriber → broadcast to all WebSocket clients → UI updates
```

## API

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/polls` | all polls with current tallies |
| `POST` | `/api/polls` | create a poll (`{ question, options[] }`) |
| `POST` | `/api/polls/:id/vote` | cast a vote (`{ optionId }`) |

## License

MIT © Wassim Jebali
