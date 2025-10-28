# Quick Reference Guide

## 🚀 Starting the Application

### Option 1: Using the Start Script (Easiest)
```bash
start.bat
```
This will automatically:
- Install dependencies if needed
- Clean up ports
- Start both backend and frontend
- Open browser automatically

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

## 📍 URLs

| Service | URL |
|---------|-----|
| Frontend (Agent Portal) | http://localhost:3000 |
| Backend API | http://localhost:4002 |
| Submit Message Form | http://localhost:4002/submit/submit_message.html |
| Health Check | http://localhost:4002/health |

## 🧪 Testing

### Create Test Messages
```bash
create-test-messages.bat
```
or
```bash
cd backend
node test-message.js
```

### Manual Message Creation
Open: http://localhost:4002/submit/submit_message.html

## 🔧 Common Commands

### Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### Clear Cache (if issues occur)
```bash
cd frontend
rmdir /s /q .parcel-cache
rmdir /s /q dist
```

### Kill Ports (if occupied)
```bash
# Find process on port 4002
netstat -ano | findstr :4002
taskkill /PID <PID> /F

# Find process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## 📊 API Quick Reference

### Create Message
```bash
curl -X POST http://localhost:4002/api/messages ^
  -H "Content-Type: application/json" ^
  -d "{\"customerName\":\"Test\",\"customerEmail\":\"test@test.com\",\"body\":\"Help!\"}"
```

### Get All Messages
```bash
curl http://localhost:4002/api/messages
```

### Get Urgent Messages Only
```bash
curl http://localhost:4002/api/messages?urgent=true
```

### Get Unresponded Messages
```bash
curl http://localhost:4002/api/messages?unresponded=true
```

### Respond to Message (ID: 1)
```bash
curl -X POST http://localhost:4002/api/messages/1/respond ^
  -H "Content-Type: application/json" ^
  -d "{\"responseBody\":\"We'll help you!\",\"agentName\":\"Agent-123\"}"
```

## 🎯 Features Checklist

- ✅ Real-time message updates via Socket.IO
- ✅ Automatic urgency detection
- ✅ Agent response system
- ✅ Message filtering
- ✅ Connection status indicator
- ✅ Loading states
- ✅ Error handling
- ✅ Responsive UI

## 🐛 Troubleshooting

### Frontend not loading?
1. Check if backend is running on port 4002
2. Check browser console for errors
3. Clear parcel cache and restart

### Messages not appearing?
1. Check socket connection status (green indicator)
2. Verify backend is running
3. Check browser console for socket errors

### Port conflicts?
1. Use the provided batch scripts
2. Or manually kill processes on ports 3000 and 4002

### Database issues?
Delete `backend/database.sqlite` and restart backend

## 📝 File Locations

| What | Where |
|------|-------|
| Backend Server | `backend/app.js` |
| Frontend App | `frontend/src/app.jsx` |
| API Routes | `backend/routes/messageRoutes.js` |
| Socket Config | `backend/socket.js` |
| Database | `backend/database.sqlite` |
| Components | `frontend/src/components/` |

## 🎨 UI Components

### AgentPortal
Main container with message list and detail view

### MessageList
Sidebar showing all messages with:
- Urgency indicators
- Response status
- Message preview
- Counters

### MessageDetail
Full message view with:
- Customer info
- Full message content
- Urgency score
- Response form/history

## ✨ Status Indicators

| Symbol | Meaning |
|--------|---------|
| 🔥 | Urgent message (score ≥ 5) |
| ✅ | Connected / Responded |
| ❌ | Disconnected |
| ⏳ | Pending response |

## 📦 Dependencies

### Backend
- express
- socket.io
- sequelize
- sqlite3
- cors
- dotenv

### Frontend
- react
- react-dom
- socket.io-client
- parcel

---

**Quick Start**: Double-click `start.bat` and you're ready to go! 🚀
