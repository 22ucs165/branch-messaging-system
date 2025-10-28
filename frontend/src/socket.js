import { io } from 'socket.io-client';
const SOCKET_URL = process.env.SOCKET_URL || 'http://localhost:4002';

const socket = io(SOCKET_URL, { 
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
});

socket.on('connect', () => {
  console.log('✅ Socket connected:', socket.id);
});

socket.on('connect_error', (error) => {
  console.error('❌ Socket connection error:', error.message);
});

socket.on('disconnect', (reason) => {
  console.log('🔌 Socket disconnected:', reason);
});

export function joinAgentsRoom({ branch } = {}) {
  socket.emit('join-agents', { branch });
  console.log('📨 Joined agents room', branch ? `for branch: ${branch}` : '');
}

export default socket;
