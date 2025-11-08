export default class DrawingState {
  constructor() {
    this.ops = [];
    this.redo = [];
  }

  apply(op) {
    if (op.type === "clear") {
      this.ops = [];
      this.redo = [];
      return {
        broadcast: { type: "op.apply", op }
      };
    }

    this.ops.push(op);
    this.redo = [];

    return {
      broadcast: {
        type: "op.apply",
        op
      }
    };
  }

  undo() {
    if (!this.ops.length) return null;

    const op = this.ops.pop();
    this.redo.push(op);

    return { rebuild: true };
  }

  redoOp() {
    if (!this.redo.length) return null;

    const op = this.redo.pop();
    this.ops.push(op);

    return { rebuild: true };
  }

  snapshot() {
    return [...this.ops];
  }
}
