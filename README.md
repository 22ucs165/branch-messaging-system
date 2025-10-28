# Branch Messaging System - Agent Portal

A real-time customer messaging system with urgency detection and agent response capabilities.

## 🚀 Features

- **Real-time Communication**: Socket.IO for instant message updates
- **Urgency Detection**: Automatic keyword-based urgency scoring (0-10)
- **Agent Portal**: Clean React interface for viewing and responding to messages
- **Message Filtering**: Filter by responded/unresponded and urgent status
- **Live Updates**: Agents see new messages instantly without refresh
- **Response Tracking**: Track which agent responded and when

## 📋 Tech Stack

### Backend
- Node.js + Express
- Socket.IO for real-time communication
- Sequelize ORM with SQLite database
- CORS enabled for cross-origin requests

### Frontend
- React 18
- Socket.IO Client
- Parcel bundler
- Vanilla CSS (no frameworks)

## 🏗️ Project Structure

```
projectneww/
├── backend/
│   ├── app.js                    # Main server file
│   ├── socket.js                 # Socket.IO configuration
│   ├── models/
│   │   ├── index.js              # Database connection
│   │   └── message.js            # Message model
│   ├── controllers/
│   │   └── messageController.js  # Business logic
│   ├── routes/
│   │   └── messageRoutes.js      # API routes
│   ├── public/
│   │   └── submit_message.html   # Test form
│   └── test-message.js           # Create test messages
│
└── frontend/
    ├── public/
    │   └── index.html            # HTML template
    └── src/
        ├── index.js              # React entry point
        ├── app.jsx               # Main App component
        ├── api.js                # API client
        ├── socket.js             # Socket.IO client
        └── components/
            ├── AgentPortal.jsx   # Main portal container
            ├── MessageList.jsx   # Message list sidebar
            └── MessageDetail.jsx # Message detail view
```

## 🔧 Setup & Installation

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation Steps

1. **Clone or navigate to the project**
   ```bash
   cd c:\Users\Hp\Desktop\projectneww
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ..\frontend
   npm install
   ```

## 🚀 Running the Application

### Start Backend Server (Terminal 1)
```bash
cd backend
npm start
```
Backend will run on: **http://localhost:4002**

### Start Frontend Server (Terminal 2)
```bash
cd frontend
npm start
```
Frontend will run on: **http://localhost:3000**

The frontend will automatically open in your default browser.

## 📊 Testing the Application

### Create Test Messages
```bash
cd backend
node test-message.js
```
This will create 5 sample messages with varying urgency levels.

### Use the Submit Form
Open in browser: **http://localhost:4002/submit/submit_message.html**

This provides a simple form to create new customer messages.

## 🔌 API Endpoints

### Messages

#### Create Message
```http
POST /api/messages
Content-Type: application/json

{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "body": "I need help with my order"
}
```

#### Get All Messages
```http
GET /api/messages
```

Query Parameters:
- `unresponded=true` - Filter unresponded messages
- `urgent=true` - Filter urgent messages

#### Get Single Message
```http
GET /api/messages/:id
```

#### Respond to Message
```http
POST /api/messages/:id/respond
Content-Type: application/json

{
  "responseBody": "Thank you for contacting us...",
  "agentName": "Agent-123"
}
```

### Health Check
```http
GET /health
```

## 🎯 How It Works

### Urgency Detection
Messages are automatically scored based on keywords:
- **refund** (5 points)
- **urgent** (6 points)
- **immediate** (5 points)
- **failed** (4 points)
- **not working** (5 points)
- **cannot login** (5 points)
- **cancel** (4 points)
- **error** (3 points)

Messages with score ≥ 5 are flagged as urgent (🔥)

### Real-Time Updates
1. When a new message arrives → Broadcast to all connected agents
2. When an agent responds → Update all agents viewing that message
3. Socket.IO rooms ensure only agents receive updates

## 🎨 UI Features

### Message List
- Color-coded by urgency (red tint for urgent)
- Shows urgency score and flag
- Response status indicators
- Preview of message content
- Unresponded and urgent counters

### Message Detail
- Full message content
- Customer information
- Urgency score display
- Response textarea (if unresponded)
- Response history (if responded)
- Loading and error states

### Status Indicator
- Green: Connected to backend
- Red: Disconnected
- Automatic reconnection attempts

## 🐛 Troubleshooting

### Port Already in Use

**Backend (Port 4002):**
```bash
netstat -ano | findstr :4002
taskkill /PID <PID> /F
```

**Frontend (Port 3000):**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Clear Parcel Cache
```bash
cd frontend
rmdir /s /q .parcel-cache
rmdir /s /q dist
```

### Database Issues
Delete `backend/database.sqlite` to reset the database.

## 📝 Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
Frontend auto-reloads on file changes with Parcel.

## 🔒 Environment Variables

Backend (`.env`):
```
PORT=4002
DATABASE_FILE=./database.sqlite
```

Frontend environment variables:
- `BACKEND_URL` - Backend API URL (default: http://localhost:4002)
- `SOCKET_URL` - Socket.IO URL (default: http://localhost:4002)

## 📦 Database Schema

### Messages Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| customerName | STRING | Customer's name |
| customerEmail | STRING | Customer's email |
| body | TEXT | Message content |
| receivedAt | DATE | When message was received |
| urgentScore | INTEGER | Urgency score (0-10) |
| urgentFlag | BOOLEAN | True if score ≥ 5 |
| responded | BOOLEAN | Response status |
| responseBody | TEXT | Agent's response |
| respondedAt | DATE | When responded |
| assignedAgent | STRING | Agent who responded |

## 🎯 Future Enhancements

- [ ] User authentication
- [ ] Message assignment to specific agents
- [ ] Message categories/tags
- [ ] Search functionality
- [ ] Message history export
- [ ] Email notifications
- [ ] Multi-language support
- [ ] Advanced urgency ML model

## 📄 License

This project is for educational/portfolio purposes.

## 👤 Author

Created as part of the Branch Messaging System project.

---

**Status**: ✅ Fully Functional

**Last Updated**: October 27, 2025
