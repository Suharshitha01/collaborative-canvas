# Real-Time Collaborative Drawing Canvas
A multi-user, real-time drawing application built using Vanilla JavaScript, HTML5 Canvas, Node.js, and WebSockets.

## Features
- Pencil, Brush, Eraser
- Adjustable width
- Color picker + swatches
- Shapes: Free, Line, Rectangle, Circle, Triangle, Arrow
- Fill / Outline mode
- Real-time multi-user drawing
- Cursor tracking
- Room system
- Presence count
- Latency display
- Global Undo/Redo
- Clear Canvas

## Tech Stack
- HTML5 Canvas
- JavaScript
- Node.js
- Express
- ws (WebSocket)

## Project Structure
collaborative-canvas/
├── client/
│   ├── index.html
│   ├── style.css
│   ├── main.js
│   ├── canvas.js
│   ├── websocket.js
├── server/
│   ├── server.js
│   ├── rooms.js
│   ├── drawing-state.js
├── package.json
├── README.md
└── ARCHITECTURE.md

## Setup
npm install  
npm start

Open:
http://localhost:3000

## Usage
1. Enter a room name
2. Click Join
3. Open the same room in two tabs to test sync
4. Draw, undo, redo, clear

## Known Limitations
- Undo/redo is global
- Canvas resets on server restart

## Time Spent
3.5 days

## License
MIT
