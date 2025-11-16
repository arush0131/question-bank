// routes/studentRoutes.js
const express = require("express");
const router = express.Router();

const { getAvailableTestsForStudent, getTestQuestions, submitTest, getTestResult } = require("../controllers/studentController");
const auth = require("../middleware/auth");
const role = require("../middleware/roles");

// Only students
router.get("/tests", auth, role("student"), getAvailableTestsForStudent);
router.get("/test/:testId/questions", auth, role("student"), getTestQuestions);
router.post("/submit-test", auth, role("student"), submitTest);
router.get("/test/:testId/result", auth, role("student"), getTestResult);

module.exports = router;
