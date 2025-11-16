// routes/adminRoutes.js
const express = require("express");
const router = express.Router();

const { createTest, listTests } = require("../controllers/adminController");
const auth = require("../middleware/auth");
const role = require("../middleware/roles");

// Admin Only Routes
router.post("/create-test", auth, role("admin"), createTest);
router.get("/tests", auth, role("admin"), listTests);

module.exports = router;
