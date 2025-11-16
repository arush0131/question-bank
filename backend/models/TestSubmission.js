const mongoose = require('mongoose');

const testSubmissionSchema = new mongoose.Schema(
  {
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Question',
        },
        answerIndex: Number, // For MCQ
        text: String, // For subjective
      },
    ],
    autoScore: {
      type: Number,
      default: 0,
    },
    autoMax: {
      type: Number,
      default: 0,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent duplicate submissions
testSubmissionSchema.index({ test: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('TestSubmission', testSubmissionSchema);

