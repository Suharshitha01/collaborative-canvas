export function connect(room, api, handlers) {
  const proto = location.protocol === "https:" ? "wss" : "ws";
  const ws = new WebSocket(`${proto}://${location.host}/ws?room=${encodeURIComponent(room)}`);

  // identify this client
  const id = Math.random().toString(36).slice(2, 6);
  const name = `user-${id}`;
  const color = `hsl(${Math.floor(Math.random()*360)},85%,45%)`;

  // ---- IMPORTANT: let canvas.js send messages through us
  const sendRaw = (o) => ws.readyState === 1 && ws.send(JSON.stringify(o));
  api._attachSend((o) => sendRaw(o));   // <-- this makes send('op', ...) work!

  ws.onopen = () => {
    sendRaw({ type: "join", user: { id: name, color, name } });
    ping();
  };

  let pingSent = 0;
  function ping() { pingSent = performance.now(); sendRaw({ type: "ping" }); }

  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);

    if (m.type === "state") { api.applyFull(m.ops); return; }
    if (m.type === "op.apply") { api.apply(m.op); return; }
    if (m.type === "cursor") { handlers.onCursor(m.id, m.x, m.y, m.color, m.name); return; }
    if (m.type === "presence") { handlers.onPresence(m.count); return; }
    if (m.type === "pong") { handlers.onLatency(Math.round(performance.now()-pingSent)); setTimeout(ping,1500); }
  };

  return {
    // for toolbar actions (undo/redo/clear)
    send: (msg) => sendRaw(msg)
  };
}
