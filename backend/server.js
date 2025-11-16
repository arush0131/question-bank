const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");


// load env
dotenv.config();


// initialize express
const app = express();


// middlewares
app.use(express.json());
app.use(cors());


// connect DB
connectDB().catch((err) => {
  console.error("Failed to connect to database:", err);
  // Don't exit in development - allow server to start even if DB fails initially
  // process.exit(1);
});


// route imports
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const studentRoutes = require("./routes/studentRoutes");


// route mounting
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/student", studentRoutes);


// basic route
app.get("/", (req, res) => {
res.send("Test Management System Backend Running...");
});


// start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));