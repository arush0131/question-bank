import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from '../../api/axios';

export default function TestResult() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResult();
  }, [testId]);

  const fetchResult = async () => {
    try {
      const res = await axios.get(`/student/test/${testId}/result`);
      setSubmission(res.data.submission);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load result');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculatePercentage = () => {
    if (!submission || submission.autoMax === 0) return 0;
    return Math.round((submission.autoScore / submission.autoMax) * 100);
  };

  const isPassed = () => {
    if (!submission) return false;
    const percentage = calculatePercentage();
    const passingPercentage = (submission.test.passingMarks / submission.test.totalMarks) * 100;
    return percentage >= passingPercentage;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading result...</p>
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="error-container">
        <div className="error-message">{error || 'Result not found'}</div>
        <Link to="/student/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const percentage = calculatePercentage();
  const passed = isPassed();

  return (
    <div className="result-container">
      <div className="result-header">
        <h1>Test Result</h1>
        <Link to="/student/dashboard" className="btn-secondary">
          Back to Dashboard
        </Link>
      </div>

      <div className="result-card">
        <div className="result-test-info">
          <h2>{submission.test.title}</h2>
          <div className="test-details">
            <span className={`badge badge-${submission.test.difficulty}`}>
              {submission.test.difficulty}
            </span>
            <span className="test-type">{submission.test.type.toUpperCase()}</span>
            <span>Submitted: {formatDate(submission.submittedAt)}</span>
          </div>
        </div>

        <div className={`result-score ${passed ? 'passed' : 'failed'}`}>
          <div className="score-circle">
            <svg className="score-svg" viewBox="0 0 36 36">
              <path
                className="score-circle-bg"
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="score-circle-fill"
                strokeDasharray={`${percentage}, 100`}
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="score-text">
              <div className="score-value">{percentage}%</div>
              <div className="score-label">{passed ? 'Passed' : 'Failed'}</div>
            </div>
          </div>

          <div className="score-details">
            <div className="score-item">
              <div className="score-label">Your Score</div>
              <div className="score-value-large">
                {submission.autoScore} / {submission.autoMax}
              </div>
              <div className="score-note">(Auto-graded MCQ only)</div>
            </div>
            <div className="score-item">
              <div className="score-label">Total Marks</div>
              <div className="score-value-large">{submission.test.totalMarks}</div>
            </div>
            <div className="score-item">
              <div className="score-label">Passing Marks</div>
              <div className="score-value-large">{submission.test.passingMarks}</div>
            </div>
          </div>
        </div>

        {submission.test.type === 'mixed' && (
          <div className="result-note">
            <p>
              <strong>Note:</strong> This test contains subjective questions that require manual grading.
              Your final score may change after teacher evaluation.
            </p>
          </div>
        )}

        <div className="result-actions">
          <Link to="/student/dashboard" className="btn-primary">
            View All Tests
          </Link>
        </div>
      </div>
    </div>
  );
}

