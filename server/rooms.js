import DrawingState from "./drawing-state.js";

export default class Rooms {
  constructor() {
    this.rooms = new Map();
  }

  get(name) {
    if (!this.rooms.has(name)) {
      this.rooms.set(name, {
        state: new DrawingState(),
        clients: new Set()
      });
    }
    return this.rooms.get(name);
  }

  join(name, ws, user) {
    const r = this.get(name);
    ws._user = user;
    ws._room = name;
    r.clients.add(ws);
    return r;
  }

  leave(ws) {
    const r = this.rooms.get(ws._room);
    if (r) {
      r.clients.delete(ws);

      if (r.clients.size === 0) {
        this.rooms.delete(ws._room);
      }
    }
  }

  broadcast(name, data) {
    const r = this.get(name);
    const msg = JSON.stringify(data);

    for (const c of r.clients) {
      if (c.readyState === 1) {
        c.send(msg);
      }
    }
  }
}
