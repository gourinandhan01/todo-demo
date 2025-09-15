// server.js - beginner friendly, in-memory ToDo demo
const express = require('express');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Basic rate limiter to help with small DoS attempts
app.use('/api/', rateLimit({ windowMs: 60*1000, max: 120 }));

// simple in-memory store (non-persistent, OK for demo)
let tasks = [];
let idSeq = 1;

app.get('/api/tasks', (req, res) => res.json(tasks));
app.post('/api/tasks', (req, res) => {
  const title = (req.body.title||'').trim();
  if (!title) return res.status(400).json({error:'title required'});
  const t = { id: idSeq++, title, done: false };
  tasks.unshift(t);
  res.status(201).json(t);
});
app.put('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const t = tasks.find(x => x.id===id);
  if (!t) return res.status(404).end();
  if (typeof req.body.done === 'boolean') t.done = req.body.done;
  if (typeof req.body.title === 'string') t.title = req.body.title;
  res.json(t);
});
app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  tasks = tasks.filter(x => x.id!==id);
  res.json({ok:true});
});

// readiness/liveness endpoints
app.get('/healthz', (req,res)=>res.send('OK'));
app.get('/readyz', (req,res)=>res.send('OK'));

// listen on PORT env or 8080 (OpenShift will set PORT)
const port = process.env.PORT || 8080;
const host = '0.0.0.0'; // listen on all interfaces
app.listen(port, host, () => console.log('Listening on ${host}:${port}'));