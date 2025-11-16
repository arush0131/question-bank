import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useContext(AuthContext);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      const res = await axios.get('/student/tests');
      setTests(res.data.tests || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tests');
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

  const isTestAvailable = (testDate) => {
    return new Date(testDate) <= new Date();
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Student Dashboard</h1>
          <p className="dashboard-subtitle">Grade {user?.grade} - Available Tests</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading tests...</div>
      ) : (
        <div className="tests-grid">
          {tests.length === 0 ? (
            <div className="empty-state">
              <p>No tests available for your grade yet.</p>
            </div>
          ) : (
            tests.map((test) => (
              <div key={test._id} className={`test-card ${test.attempted ? 'test-attempted' : ''}`}>
                <div className="test-card-header">
                  <h3>{test.title}</h3>
                  <div className="badge-group">
                    <span className={`badge badge-${test.difficulty}`}>
                      {test.difficulty}
                    </span>
                    {test.attempted && (
                      <span className="badge badge-completed">Completed</span>
                    )}
                  </div>
                </div>
                <div className="test-card-body">
                  <div className="test-info">
                    <span><strong>Type:</strong> {test.type.toUpperCase()}</span>
                    <span><strong>Duration:</strong> {test.durationMinutes} minutes</span>
                    <span><strong>Date:</strong> {formatDate(test.date)}</span>
                    <span><strong>Total Marks:</strong> {test.totalMarks}</span>
                    <span><strong>Passing Marks:</strong> {test.passingMarks}</span>
                  </div>
                  <div className="test-card-actions">
                    {test.attempted ? (
                      <Link
                        to={`/student/test-result/${test._id}`}
                        className="btn-success"
                      >
                        View Result
                      </Link>
                    ) : isTestAvailable(test.date) ? (
                      <Link
                        to={`/student/attempt-test/${test._id}`}
                        className="btn-primary"
                      >
                        Attempt Test
                      </Link>
                    ) : (
                      <button className="btn-disabled" disabled>
                        Test not available yet
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
