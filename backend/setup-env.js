// Setup script to create .env file
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const envExample = `# MongoDB Connection String
# For local MongoDB (default):
MONGO_URI=mongodb://localhost:27017/testmanagement

# For MongoDB Atlas, replace with your connection string:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname

# JWT Secret Key (use a strong random string)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_${Date.now()}

# Server Port (optional, defaults to 5000)
PORT=5000
`;

if (fs.existsSync(envPath)) {
  console.log('.env file already exists. Skipping creation.');
  console.log('If you need to recreate it, delete .env and run this script again.');
} else {
  fs.writeFileSync(envPath, envExample);
  console.log('✅ .env file created successfully!');
  console.log('📝 Please edit .env file and update:');
  console.log('   1. MONGO_URI - Your MongoDB connection string');
  console.log('   2. JWT_SECRET - A strong secret key');
  console.log('');
  console.log('For local MongoDB, make sure MongoDB is running.');
  console.log('For MongoDB Atlas, use your connection string from the Atlas dashboard.');
}

