// routes/authRoutes.js
const express = require("express");
const router = express.Router();

const { register, login, logout } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);   // <-- added logout route

module.exports = router;
