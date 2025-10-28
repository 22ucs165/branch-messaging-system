const { Server } = require('socket.io');

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: ["http://localhost:3000", "http://localhost:3001"], // Support both ports
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  io.on('connection', socket => {
    console.log('✅ Socket connected:', socket.id);

    socket.on('join-agents', (payload) => {
      socket.join('agents');
      let branch = 'general';
      if (payload && payload.branch) {
        branch = String(payload.branch);
        socket.join(`branch:${branch}`);
      }
      console.log(`📨 Socket ${socket.id} joined agents room${branch ? ' and branch:'+branch : ''}`);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected:', socket.id);
    });

    socket.on('error', (error) => {
      console.error('❌ Socket error:', error);
    });
  });

  console.log('🚀 Socket.IO initialized');
}

async function broadcastNewMessage(message) {
  if (!io) {
    console.warn('⚠️ Cannot broadcast: Socket.IO not initialized');
    return;
  }
  console.log('📤 Broadcasting new message:', message.id);
  io.to('agents').emit('new-message', message);
  if (message.branch) io.to(`branch:${message.branch}`).emit('new-message', message);
}

async function broadcastUpdate(message) {
  if (!io) {
    console.warn('⚠️ Cannot broadcast: Socket.IO not initialized');
    return;
  }
  console.log('📤 Broadcasting message update:', message.id);
  io.to('agents').emit('update-message', message);
  if (message.branch) io.to(`branch:${message.branch}`).emit('update-message', message);
}

module.exports = { initSocket, broadcastNewMessage, broadcastUpdate };
