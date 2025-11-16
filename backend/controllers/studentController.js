const Test = require('../models/Test');
const Question = require('../models/Question');
const TestSubmission = require('../models/TestSubmission');

// Student: fetch available tests for student's grade
exports.getAvailableTestsForStudent = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'student') return res.status(403).json({ message: 'Forbidden' });

    // only tests for the student's grade
    const grade = req.user.grade;
    if (grade === undefined || grade === null) return res.status(400).json({ message: 'Student has no grade assigned' });

    const tests = await Test.find({ grade }).select('title difficulty durationMinutes type date totalMarks passingMarks');
    
    // Check which tests have been attempted
    const testIds = tests.map(t => t._id);
    const submissions = await TestSubmission.find({ 
      student: req.user._id, 
      test: { $in: testIds } 
    }).select('test');

    const attemptedTestIds = new Set(submissions.map(s => s.test.toString()));

    const testsWithStatus = tests.map(test => ({
      ...test.toObject(),
      attempted: attemptedTestIds.has(test._id.toString()),
    }));

    res.json({ tests: testsWithStatus });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Student: get questions for a test
exports.getTestQuestions = async (req, res) => {
  try {
    const { testId } = req.params;
    
    // Verify test exists and is for student's grade
    const test = await Test.findById(testId);
    if (!test) return res.status(404).json({ message: 'Test not found' });
    
    if (test.grade !== req.user.grade) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if student has already attempted this test
    const existingSubmission = await TestSubmission.findOne({ 
      test: testId, 
      student: req.user._id 
    });

    if (existingSubmission) {
      return res.status(400).json({ 
        message: 'You have already attempted this test',
        submissionId: existingSubmission._id 
      });
    }

    // Get questions but hide correct answers for MCQ
    const questions = await Question.find({ test: testId }).select('-correctOptionIndex');
    
    // For MCQ, we'll send options but not the correct answer index
    const questionsData = questions.map(q => ({
      _id: q._id,
      text: q.text,
      type: q.type,
      options: q.type === 'mcq' ? q.options : undefined,
      marks: q.marks,
    }));

    res.json({ questions: questionsData, test });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Student: submit test answers
exports.submitTest = async (req, res) => {
  try {
    const { testId, answers } = req.body; // answers: [{ questionId, answerIndex/text }]
    if (!testId || !Array.isArray(answers)) return res.status(400).json({ message: 'Missing testId or answers' });

    // Check if already submitted
    const existingSubmission = await TestSubmission.findOne({ 
      test: testId, 
      student: req.user._id 
    });

    if (existingSubmission) {
      return res.status(400).json({ message: 'Test already submitted' });
    }

    // Verify test exists and is for student's grade
    const test = await Test.findById(testId);
    if (!test) return res.status(404).json({ message: 'Test not found' });
    
    if (test.grade !== req.user.grade) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // fetch MCQ questions for the test (we can compute score for MCQs only)
    const questions = await Question.find({ test: testId });

    // compute score (MCQ only, subjective require manual grading)
    let score = 0;
    let totalAutoMarks = 0;
    const questionMap = {};
    questions.forEach(q => questionMap[q._id.toString()] = q);

    for (const ans of answers) {
      const q = questionMap[ans.questionId];
      if (!q) continue;
      if (q.type === 'mcq') {
        totalAutoMarks += (q.marks || 1);
        if (q.correctOptionIndex === ans.answerIndex) score += (q.marks || 1);
      }
      // subjective: skip auto scoring
    }

    // Save submission
    const submission = new TestSubmission({
      test: testId,
      student: req.user._id,
      answers: answers.map(ans => ({
        questionId: ans.questionId,
        answerIndex: ans.answerIndex,
        text: ans.text,
      })),
      autoScore: score,
      autoMax: totalAutoMarks,
    });

    await submission.save();

    res.json({ 
      message: 'Test submitted successfully', 
      submissionId: submission._id,
      autoScore: score, 
      autoMax: totalAutoMarks,
      totalMarks: test.totalMarks,
      passingMarks: test.passingMarks,
      note: 'Subjective questions need manual grading' 
    });
  } catch (err) {
    console.error(err);
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Test already submitted' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// Student: get test result
exports.getTestResult = async (req, res) => {
  try {
    const { testId } = req.params;

    const submission = await TestSubmission.findOne({ 
      test: testId, 
      student: req.user._id 
    }).populate('test', 'title totalMarks passingMarks difficulty type date');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    res.json({ submission });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
