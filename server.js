// Custom Next.js server hosting a native WebSocket endpoint (/ws). Vote tallies
// are published to Redis by the vote API; this process subscribes and fans them
// out to every connected client — so updates work across multiple instances.
const { createServer } = require("http");
const next = require("next");
const { WebSocketServer } = require("ws");

const { initDb } = require("./lib/pg");
const { getSubscriber, CHANNEL } = require("./lib/redis");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();
const PORT = parseInt(process.env.PORT || "3000", 10);

app.prepare().then(async () => {
  try {
    await initDb();
    console.log("[pg] schema ready");
  } catch (e) {
    console.warn("[pg] init failed:", e.message);
  }

  const server = createServer((req, res) => handle(req, res));
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    ws.send(JSON.stringify({ type: "connected" }));
  });

  const broadcast = (data) => {
    const msg = JSON.stringify(data);
    wss.clients.forEach((c) => {
      if (c.readyState === 1) c.send(msg);
    });
  };

  try {
    const sub = await getSubscriber();
    await sub.subscribe(CHANNEL, (message) => broadcast(JSON.parse(message)));
    console.log(`[ws] subscribed to "${CHANNEL}"`);
  } catch (e) {
    console.warn("[redis] subscriber unavailable:", e.message);
  }

  server.listen(PORT, () => console.log(`PollWave on :${PORT}`));
});
