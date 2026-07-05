const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const dotenv = require('dotenv/config')

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const users = new Map(); // socketId -> username

io.on('connection', (socket) => {
  console.log('connected:', socket.id);

  socket.on('join', (username) => {
    users.set(socket.id, username);
    io.emit('system', `${username} joined the chat`);
  });

  socket.on('chat message', (msg) => {
    const user = users.get(socket.id) || 'Anonymous';
    io.emit('chat message', { user, msg, time: new Date().toLocaleTimeString() });
  });

  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    users.delete(socket.id);
    if (user) io.emit('system', `${user} left the chat`);
  });
});

const PORT = process.env.PORT
server.listen(PORT, () => {
  console.log(`Chat running at http://localhost:${PORT}`);
});