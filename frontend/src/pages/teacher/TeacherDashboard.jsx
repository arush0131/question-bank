import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../../api/axios';

export default function TeacherDashboard() {
  const [selectedGrade, setSelectedGrade] = useState('');
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedGrade) {
      fetchTests();
    } else {
      setTests([]);
    }
  }, [selectedGrade]);

  const fetchTests = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`/teacher/tests?grade=${selectedGrade}`);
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
    });
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Teacher Dashboard</h1>
      </div>

      <div className="filter-section">
        <div className="form-group">
          <label htmlFor="grade">Select Grade to Add Questions</label>
          <select
            id="grade"
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="grade-select"
          >
            <option value="">-- Select Grade --</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((grade) => (
              <option key={grade} value={grade}>
                Grade {grade}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {!selectedGrade ? (
        <div className="empty-state">
          <p>Please select a grade to view tests and add questions.</p>
        </div>
      ) : loading ? (
        <div className="loading">Loading tests...</div>
      ) : (
        <div className="tests-grid">
          {tests.length === 0 ? (
            <div className="empty-state">
              <p>No tests found for Grade {selectedGrade}. Ask admin to create tests for this grade.</p>
            </div>
          ) : (
            tests.map((test) => (
              <div key={test._id} className="test-card">
                <div className="test-card-header">
                  <h3>{test.title}</h3>
                  <span className={`badge badge-${test.difficulty}`}>
                    {test.difficulty}
                  </span>
                </div>
                <div className="test-card-body">
                  <div className="test-info">
                    <span><strong>Grade:</strong> {test.grade}</span>
                    <span><strong>Type:</strong> {test.type.toUpperCase()}</span>
                    <span><strong>Date:</strong> {formatDate(test.date)}</span>
                  </div>
                  <div className="test-card-actions">
                    <Link
                      to={`/teacher/add-questions/${test._id}`}
                      className="btn-primary"
                    >
                      Add Questions
                    </Link>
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

