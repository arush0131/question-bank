import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../../api/axios';

export default function AdminDashboard() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      const res = await axios.get('/admin/tests');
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
        <h1>Admin Dashboard</h1>
        <Link to="/admin/create-test" className="btn-primary">
          Create New Test
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading tests...</div>
      ) : (
        <div className="tests-grid">
          {tests.length === 0 ? (
            <div className="empty-state">
              <p>No tests created yet. Create your first test!</p>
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
                    <span><strong>Duration:</strong> {test.durationMinutes} min</span>
                    <span><strong>Date:</strong> {formatDate(test.date)}</span>
                    <span><strong>Total Marks:</strong> {test.totalMarks}</span>
                    <span><strong>Passing Marks:</strong> {test.passingMarks}</span>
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
