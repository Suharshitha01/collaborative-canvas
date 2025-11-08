export function setupCanvas(canvasId, state) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");

  // Offscreen buffer (permanent drawing)
  const off = document.createElement("canvas");
  off.width = canvas.width;
  off.height = canvas.height;
  const offCtx = off.getContext("2d");

  const cursorsLayer = document.getElementById("cursors");

  let drawing = false;
  let points = [];
  let start = null;
  let lastXY = { x: 0, y: 0 };

  // ====================================
  // PUBLIC API for WebSocket
  // ====================================
  const api = {
    apply(op) {
      if (op.type === "stroke") drawStroke(offCtx, op);
      else if (op.type === "shape") drawShape(offCtx, op);
      else if (op.type === "clear") offCtx.clearRect(0, 0, off.width, off.height);

      redraw();
    },

    applyFull(ops) {
      offCtx.clearRect(0, 0, off.width, off.height);
      ops.forEach(op => api.apply(op));
    },

    getCursor() {
      return lastXY;
    },

    _attachSend: fn => (send = wrapSend(fn))
  };

  // ====================================
  // Drawing functions
  // ====================================
  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(off, 0, 0);
  }

  function drawStroke(g, stroke) {
    g.save();
    if (stroke.erase) g.globalCompositeOperation = "destination-out";
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = stroke.width;
    g.strokeStyle = stroke.color;

    const pts = stroke.points;
    if (!pts || pts.length < 2) {
      g.restore();
      return;
    }

    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
    g.stroke();
    g.restore();
  }

  function drawShape(g, op) {
    const { shape, x1, y1, x2, y2, color, width, fill, erase } = op;

    g.save();
    if (erase) g.globalCompositeOperation = "destination-out";
    g.lineWidth = width;
    g.strokeStyle = color;
    g.fillStyle = color;

    const rw = Math.abs(x2 - x1);
    const rh = Math.abs(y2 - y1);

    if (shape === "rect") {
      fill
        ? g.fillRect(Math.min(x1, x2), Math.min(y1, y2), rw, rh)
        : g.strokeRect(Math.min(x1, x2), Math.min(y1, y2), rw, rh);
    } else if (shape === "line") {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }

    g.restore();
  }

  // ====================================
  // Pointer utilities
  // ====================================
  function xy(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function startDraw(e) {
    drawing = true;
    points = [xy(e)];
    start = points[0];
    lastXY = start;
    send("cursor", lastXY);
  }

  function moveDraw(e) {
    const p = xy(e);
    lastXY = p;
    send("cursor", p);

    if (!drawing) return;

    // freehand
    if (state.shape === "free") {
      points.push(p);
      redraw();
      drawStroke(ctx, {
        type: "stroke",
        color: state.color,
        width: state.width,
        erase: state.tool === "eraser",
        points
      });
    }
  }

  function endDraw() {
    if (!drawing) return;
    drawing = false;

    if (state.shape === "free") {
      send("op", {
        type: "stroke",
        color: state.color,
        width: state.width,
        erase: state.tool === "eraser",
        points: [...points]
      });
    }

    points = [];
  }

  canvas.addEventListener("pointerdown", startDraw);
  canvas.addEventListener("pointermove", moveDraw);
  window.addEventListener("pointerup", endDraw);

  // ====================================
  // WebSocket send wrapper
  // ====================================
  let send = () => {};

  function wrapSend(fn) {
    return (kind, payload) => {
      if (kind === "op") fn({ type: "op.delta", op: payload });
      else if (kind === "cursor") fn({ type: "cursor", ...payload });
    };
  }

  return { api, cursorsLayer };
}
