import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../../api/axios';

export default function AttemptTest() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(null);
  const submitRef = useRef(null);

  useEffect(() => {
    fetchTestData();
  }, [testId]);

  useEffect(() => {
    if (test && timeLeft !== null && timeLeft > 0) {
      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (submitRef.current) {
              submitRef.current();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [test, timeLeft]);

  const fetchTestData = async () => {
    try {
      const questionsRes = await axios.get(`/student/test/${testId}/questions`);
      setTest(questionsRes.data.test);
      setQuestions(questionsRes.data.questions || []);
      
      if (questionsRes.data.test) {
        setTimeLeft(questionsRes.data.test.durationMinutes * 60);
      }
    } catch (err) {
      if (err.response?.status === 400 && err.response?.data?.submissionId) {
        // Already attempted - redirect to result
        navigate(`/student/test-result/${testId}`);
      } else {
        setError(err.response?.data?.message || 'Failed to load test');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const handleSubmit = useCallback(async (e) => {
    if (e) e.preventDefault();
    
    if (Object.keys(answers).length === 0 && !e) {
      setError('');
    } else if (Object.keys(answers).length === 0) {
      setError('Please answer at least one question');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const answersArray = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answerIndex: typeof answer === 'number' ? answer : undefined,
        text: typeof answer === 'string' ? answer : undefined,
      }));

      const res = await axios.post('/student/submit-test', {
        testId,
        answers: answersArray,
      });

      // Navigate to result page
      navigate(`/student/test-result/${testId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  }, [answers, testId, navigate]);

  useEffect(() => {
    submitRef.current = () => handleSubmit();
  }, [handleSubmit]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getQuestionStatus = (index) => {
    const questionId = questions[index]?._id;
    if (!questionId) return 'unanswered';
    if (answers[questionId] !== undefined && answers[questionId] !== '') {
      return 'answered';
    }
    return 'unanswered';
  };

  const goToQuestion = (index) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestion(index);
      // Scroll to top of question
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading test...</p>
      </div>
    );
  }

  if (!test || questions.length === 0) {
    return (
      <div className="error-container">
        <div className="error-message">
          {error || 'Test not found or no questions available'}
        </div>
        <button onClick={() => navigate('/student/dashboard')} className="btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const answeredCount = Object.keys(answers).filter(
    key => answers[key] !== undefined && answers[key] !== ''
  ).length;

  return (
    <div className="test-attempt-container">
      <div className="test-attempt-header">
        <div className="test-header-info">
          <h1>{test.title}</h1>
          <div className="test-meta">
            <span>Duration: {test.durationMinutes} min</span>
            <span>•</span>
            <span>Questions: {questions.length}</span>
            <span>•</span>
            <span>Answered: {answeredCount}/{questions.length}</span>
          </div>
        </div>
        <div className={`timer ${timeLeft < 300 ? 'timer-warning' : ''}`}>
          <div className="timer-icon">⏱️</div>
          <div>
            <div className="timer-label">Time Left</div>
            <div className="timer-value">{formatTime(timeLeft)}</div>
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="test-layout">
        {/* Question Palette */}
        <div className="question-palette">
          <div className="palette-header">
            <h3>Question Palette</h3>
            <div className="palette-legend">
              <div className="legend-item">
                <span className="legend-dot answered"></span>
                <span>Answered</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot unanswered"></span>
                <span>Unanswered</span>
              </div>
            </div>
          </div>
          <div className="palette-grid">
            {questions.map((q, index) => {
              const status = getQuestionStatus(index);
              return (
                <button
                  key={q._id}
                  className={`palette-item ${status} ${currentQuestion === index ? 'active' : ''}`}
                  onClick={() => goToQuestion(index)}
                  title={`Question ${index + 1}`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
          <div className="palette-stats">
            <div className="stat-item">
              <strong>{answeredCount}</strong>
              <span>Answered</span>
            </div>
            <div className="stat-item">
              <strong>{questions.length - answeredCount}</strong>
              <span>Remaining</span>
            </div>
          </div>
        </div>

        {/* Question Content */}
        <div className="test-content">
          <form onSubmit={handleSubmit} className="test-form">
            <div className="question-card">
              <div className="question-header">
                <div>
                  <h3>
                    Question {currentQuestion + 1} of {questions.length}
                    <span className="question-marks">({currentQ.marks} marks)</span>
                  </h3>
                </div>
                <span className={`question-type type-${currentQ.type}`}>
                  {currentQ.type.toUpperCase()}
                </span>
              </div>
              <p className="question-text">{currentQ.text}</p>

              {currentQ.type === 'mcq' ? (
                <div className="options-list">
                  {currentQ.options.map((option, optIndex) => (
                    <label
                      key={optIndex}
                      className={`option-label ${
                        answers[currentQ._id] === optIndex ? 'selected' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${currentQ._id}`}
                        value={optIndex}
                        checked={answers[currentQ._id] === optIndex}
                        onChange={() => handleAnswerChange(currentQ._id, optIndex)}
                      />
                      <span className="option-text">{option}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <textarea
                  value={answers[currentQ._id] || ''}
                  onChange={(e) => handleAnswerChange(currentQ._id, e.target.value)}
                  placeholder="Type your answer here..."
                  rows="8"
                  className="answer-textarea"
                />
              )}

              <div className="question-navigation">
                <button
                  type="button"
                  onClick={() => goToQuestion(currentQuestion - 1)}
                  disabled={currentQuestion === 0}
                  className="btn-nav"
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  onClick={() => goToQuestion(currentQuestion + 1)}
                  disabled={currentQuestion === questions.length - 1}
                  className="btn-nav"
                >
                  Next →
                </button>
              </div>
            </div>

            <div className="test-actions">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Are you sure you want to cancel? Your progress will be lost.')) {
                    navigate('/student/dashboard');
                  }
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary btn-submit"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Test'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
