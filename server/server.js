import http from "http";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer } from "ws";
import Rooms from "./rooms.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "..", "client"))); // serve client folder

const server = http.createServer(app);

const wss = new WebSocketServer({
  server,
  path: "/ws"
});

const rooms = new Rooms();

wss.on("connection", (ws, req) => {
  const url = new URL(req.url, "http://localhost");
  const room = url.searchParams.get("room") || "default";

  ws.on("message", (raw) => {
    const m = JSON.parse(raw);

    // JOIN
    if (m.type === "join") {
      rooms.join(room, ws, m.user);

      ws.send(
        JSON.stringify({
          type: "state",
          ops: rooms.get(room).state.snapshot()
        })
      );

      rooms.broadcast(room, {
        type: "presence",
        count: rooms.get(room).clients.size
      });

      return;
    }

    // PING → PONG (latency)
    if (m.type === "ping") {
      ws.send(JSON.stringify({ type: "pong" }));
      return;
    }

    // CURSOR EVENT
    if (m.type === "cursor") {
      const u = ws._user || {};
      rooms.broadcast(room, {
        type: "cursor",
        id: u.id,
        x: m.x,
        y: m.y,
        color: u.color,
        name: u.name
      });
      return;
    }

    // GET ROOM
    const R = rooms.get(room);

    // APPLY STROKE/SHAPE OP
    if (m.type === "op.delta") {
      const result = R.state.apply(m.op);

      if (result?.broadcast) {
        rooms.broadcast(room, result.broadcast);
      }
      return;
    }

    // UNDO
    if (m.type === "op.undo") {
      const result = R.state.undo();

      if (result) {
        rooms.broadcast(room, {
          type: "state",
          ops: R.state.snapshot()
        });
      }
      return;
    }

    // REDO
    if (m.type === "op.redo") {
      const result = R.state.redoOp();

      if (result) {
        rooms.broadcast(room, {
          type: "state",
          ops: R.state.snapshot()
        });
      }
      return;
    }

    // CLEAR CANVAS
    if (m.type === "op.clear") {
      const result = R.state.apply({ type: "clear" });

      if (result?.broadcast) {
        rooms.broadcast(room, result.broadcast);
      }
      return;
    }
  });

  ws.on("close", () => {
    rooms.leave(ws);
    const r = rooms.get(room);

    rooms.broadcast(room, {
      type: "presence",
      count: r ? r.clients.size : 0
    });
  });
});

// START SERVER
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
