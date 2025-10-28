require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { sequelize } = require('./models');
const messageRoutes = require('./routes/messageRoutes');
const { initSocket } = require('./socket');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],  // Support both ports
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files - serve HTML pages
app.use(express.static(__dirname + '/public'));
app.use('/submit', express.static(__dirname + '/public'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend is running', timestamp: new Date() });
});

// API routes
app.use('/api/messages', messageRoutes);

// Start server after DB sync
const PORT = process.env.PORT || 4002;

initSocket(server); // attach socket.io and event handlers

// Use alter:true to auto-add new columns (SQLite safe)
sequelize.sync({ alter: true }).then(() => {
  server.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to sync DB:', err);
});
