# How to Start the Backend Server

## Quick Start

1. **Make sure MongoDB is running**
   - If using local MongoDB, start the MongoDB service
   - If using MongoDB Atlas, verify your connection string in .env

2. **Install dependencies** (if not already done)
   ```bash
   npm install
   ```

3. **Check your .env file**
   Make sure it contains:
   ```
   MONGO_URI=mongodb://localhost:27017/testmanagement
   JWT_SECRET=your_secret_key
   PORT=5000
   ```

4. **Start the server**
   ```bash
   npm start
   ```
   or
   ```bash
   node server.js
   ```

5. **Verify it's running**
   You should see:
   - "MongoDB Connected: ..."
   - "Server running on port 5000"

6. **Test the connection**
   Open browser: http://localhost:5000
   Should see: "Test Management System Backend Running..."

## Common Issues

### ERR_CONNECTION_REFUSED
- **Backend server is not running** - Start it with `npm start`
- **Wrong port** - Check if port 5000 is available
- **Firewall blocking** - Check Windows Firewall settings

### MongoDB Connection Error
- **MongoDB not running** - Start MongoDB service
- **Wrong MONGO_URI** - Check .env file
- **Network issues** - For Atlas, check IP whitelist

### Missing Dependencies
Run: `npm install`

