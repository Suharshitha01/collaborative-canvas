# Architecture Overview

## 1. Data Flow
Client → Server: op.delta, cursor, undo, redo, clear  
Server → Clients: op.apply, state, cursor, presence

## 2. WebSocket Protocol

### Client → Server
- join
- cursor
- op.delta
- op.undo
- op.redo
- op.clear
- ping

### Server → Client
- state
- op.apply
- cursor
- presence
- pong

## 3. Undo/Redo Logic
ops[] : applied operations  
redo[] : undone operations

Undo:
- pop last op → redo[]
- broadcast full state

Redo:
- pop redo[] → ops[]
- broadcast full state

## 4. Canvas System
- Offscreen canvas stores permanent drawing
- Main canvas for preview
- HTML overlay for cursors
- Clients render strokes, not pixels

## 5. Rooms
Each room contains:
- clients: Set<WebSocket>
- state: { ops:[], redo:[] }

Rooms are created automatically and removed when empty.

## 6. Performance
- Only stroke metadata sent
- Offscreen canvas reduces redraws
- Cursor events are lightweight
- Latency measured via ping/pong

## 7. Security
- No authentication
- Room names provided by user
- Same-origin browser policy
