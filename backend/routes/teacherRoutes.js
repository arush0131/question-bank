// routes/teacherRoutes.js
const express = require("express");
const router = express.Router();

const { addQuestionToTest, getTestsByGrade, getTestDetails } = require("../controllers/teacherController");
const auth = require("../middleware/auth");
const role = require("../middleware/roles");

// Only teachers
router.get("/tests", auth, role("teacher"), getTestsByGrade);
// More specific route first to avoid conflicts
router.post("/test/:testId/question", auth, role("teacher"), addQuestionToTest);
router.get("/test/:testId", auth, role("teacher"), getTestDetails);

module.exports = router;
