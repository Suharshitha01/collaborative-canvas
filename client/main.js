import { setupCanvas } from './canvas.js';
import { connect } from './websocket.js';


const palette = ['#111111','#f44336','#ff9800','#ffc107','#4caf50','#00bcd4','#2196f3','#3f51b5','#9c27b0','#e91e63','#795548','#607d8b'];


// Build color swatches
const swatches = document.getElementById('colors');
palette.forEach(c=>{
const b = document.createElement('button');
b.className='swatch'; b.style.background=c; b.dataset.color=c; b.title=c;
b.addEventListener('click',()=> state.color=c);
swatches.appendChild(b);
});


// UI state
export const state = {
tool:'pencil', shape:'free', width:4, color:'#111111', fill:false,
setTool(t){ this.tool=t; document.querySelectorAll('.tool').forEach(x=>x.classList.toggle('active',x.dataset.tool===t)); },
setShape(s){ this.shape=s; document.querySelectorAll('.shape').forEach(x=>x.classList.toggle('active',x.dataset.shape===s)); },
};


for (const el of document.querySelectorAll('.tool')) el.addEventListener('click', e=> state.setTool(e.currentTarget.dataset.tool));
for (const el of document.querySelectorAll('.shape')) el.addEventListener('click', e=> state.setShape(e.currentTarget.dataset.shape));
document.getElementById('fill').addEventListener('change', e=> state.fill=e.target.checked);
document.getElementById('width').addEventListener('input', e=> state.width=parseInt(e.target.value,10));
document.getElementById('colorPicker').addEventListener('input', e=> state.color=e.target.value);


// Keyboard shortcuts
window.addEventListener('keydown', (e)=>{
if ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z'){ e.shiftKey?redo():undo(); e.preventDefault(); }
if ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='y'){ redo(); e.preventDefault(); }
});


const room = new URLSearchParams(location.search).get('room')||'default';
document.getElementById('room').textContent = `room: ${room}`;


const { api, cursorsLayer } = setupCanvas('canvas', state);


const ws = connect(room, api, {
onPresence: (n)=> document.getElementById('presence').textContent = `• ${n} online`,
onLatency: (ms)=> document.getElementById('latency').textContent = `latency: ${ms} ms`,
onCursor: (id, x, y, color, name)=>{
let el = document.getElementById('c_'+id);
if(!el){
el = document.createElement('div'); el.id='c_'+id; el.className='cursor';
const dot = document.createElement('span'); dot.className='dot'; dot.style.background=color; el.appendChild(dot);
const label = document.createElement('span'); label.textContent = name||id.slice(0,4); el.appendChild(label);
cursorsLayer.appendChild(el);
}
el.style.left = x+'px'; el.style.top = y+'px';
}
});


// Toolbar actions
document.getElementById('undo').onclick = ()=> ws.send({type:'op.undo'});
document.getElementById('redo').onclick = ()=> ws.send({type:'op.redo'});
document.getElementById('clear').onclick = ()=> ws.send({type:'op.clear'});


function undo(){ ws.send({type:'op.undo'}); }
function redo(){ ws.send({type:'op.redo'}); }