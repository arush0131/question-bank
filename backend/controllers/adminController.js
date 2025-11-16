const Test = require('../models/Test');

// Admin: create a test
exports.createTest = async (req, res) => {
  try {
    const { title, difficulty, durationMinutes, type, totalMarks, passingMarks, grade, date } = req.body;

    if (!title || !durationMinutes || !type || grade === undefined || !date) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const test = new Test({
      title,
      difficulty: difficulty || 'medium',
      durationMinutes,
      type,
      totalMarks: totalMarks ?? 100,
      passingMarks: passingMarks ?? 40,
      grade,
      date: new Date(date),
      createdBy: req.user._id
    });

    await test.save();
    res.status(201).json({ message: 'Test created', test });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin: list all tests (with createdBy info)
exports.listTests = async (req, res) => {
  try {
    const tests = await Test.find().populate('createdBy', 'name email');
    res.json({ tests });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
