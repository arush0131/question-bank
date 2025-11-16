const Test = require('../models/Test');
const Question = require('../models/Question');

// Teacher: get tests filtered by grade (for dropdown)
exports.getTestsByGrade = async (req, res) => {
  try {
    const gradeQuery = req.query.grade ? Number(req.query.grade) : null;
    const filter = gradeQuery !== null ? { grade: gradeQuery } : {};
    // Only future or upcoming tests? (optional) For now return all that match grade
    const tests = await Test.find(filter).select('title grade difficulty date type');
    res.json({ tests });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Teacher: get test details for adding questions
exports.getTestDetails = async (req, res) => {
  try {
    const { testId } = req.params;
    
    console.log('getTestDetails called with testId:', testId);
    
    if (!testId) {
      return res.status(400).json({ message: 'Test ID is required' });
    }

    // Validate MongoDB ObjectId format
    if (!/^[0-9a-fA-F]{24}$/.test(testId)) {
      return res.status(400).json({ message: 'Invalid test ID format' });
    }

    const test = await Test.findById(testId).select('title grade difficulty date type');
    
    if (!test) {
      console.log('Test not found for ID:', testId);
      return res.status(404).json({ message: 'Test not found' });
    }

    console.log('Test found:', test.title);
    res.json({ test });
  } catch (err) {
    console.error('Error fetching test details:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Teacher: add a question to a test (testId param)
exports.addQuestionToTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const { text, type, options, correctOptionIndex, marks } = req.body;

    // basic validation
    if (!text || !type) return res.status(400).json({ message: 'Question text and type required' });
    if (!['mcq','subjective'].includes(type)) return res.status(400).json({ message: 'Invalid question type' });

    // Confirm test exists and check type compatibility
    const test = await Test.findById(testId);
    if (!test) return res.status(404).json({ message: 'Test not found' });

    // Validate question type matches test type
    if (test.type === 'mcq' && type !== 'mcq') {
      return res.status(400).json({ message: 'This test only accepts MCQ questions' });
    }
    if (test.type === 'subjective' && type !== 'subjective') {
      return res.status(400).json({ message: 'This test only accepts Subjective questions' });
    }

    // If MCQ ensure options and correctOptionIndex
    if (type === 'mcq') {
      if (!Array.isArray(options) || options.length < 2) return res.status(400).json({ message: 'MCQ must have at least 2 options' });
      if (typeof correctOptionIndex !== 'number' || correctOptionIndex < 0 || correctOptionIndex >= options.length) {
        return res.status(400).json({ message: 'Invalid correctOptionIndex' });
      }
    }

    const question = new Question({
      test: test._id,
      addedBy: req.user._id,
      text,
      type,
      options: type === 'mcq' ? options : [],
      correctOptionIndex: type === 'mcq' ? correctOptionIndex : undefined,
      marks: marks ?? 1
    });

    await question.save();
    res.status(201).json({ message: 'Question added', question });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
