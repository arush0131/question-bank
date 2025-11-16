# Backend Setup Instructions

## Prerequisites
- Node.js installed
- MongoDB installed and running (or MongoDB Atlas account)

## Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Create .env file**
   Create a `.env` file in the backend directory with the following:
   ```
   MONGO_URI=mongodb://localhost:27017/testmanagement
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   PORT=5000
   ```

   **For MongoDB Atlas:**
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
   ```

3. **Start MongoDB** (if using local MongoDB)
   - Windows: Make sure MongoDB service is running
   - Mac/Linux: `sudo systemctl start mongod` or `brew services start mongodb-community`

4. **Start the Server**
   ```bash
   npm start
   ```
   or
   ```bash
   node server.js
   ```

   You should see:
   - "MongoDB Connected: ..."
   - "Server running on port 5000"

## Troubleshooting

### Connection Refused Error
- Make sure the backend server is running
- Check if MongoDB is running
- Verify the MONGO_URI in .env file is correct
- Check if port 5000 is available

### MongoDB Connection Error
- Verify MongoDB is installed and running
- Check the connection string in .env
- For MongoDB Atlas, ensure your IP is whitelisted

