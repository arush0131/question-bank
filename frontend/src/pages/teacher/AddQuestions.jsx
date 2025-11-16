import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../../api/axios';

export default function AddQuestions() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingTest, setFetchingTest] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    text: '',
    type: 'mcq',
    marks: 1,
    options: ['', '', '', ''],
    correctOptionIndex: 0,
  });

  useEffect(() => {
    fetchTestDetails();
  }, [testId]);

  const fetchTestDetails = async () => {
    try {
      if (!testId) {
        setError('Test ID is missing');
        setFetchingTest(false);
        return;
      }

      const res = await axios.get(`/teacher/test/${testId}`);
      
      if (!res.data || !res.data.test) {
        setError('Invalid response from server');
        setFetchingTest(false);
        return;
      }

      setTest(res.data.test);
      
      // Set default question type based on test type
      if (res.data.test.type === 'mcq') {
        setFormData(prev => ({ ...prev, type: 'mcq' }));
      } else if (res.data.test.type === 'subjective') {
        setFormData(prev => ({ ...prev, type: 'subjective' }));
      } else {
        // For mixed, default to mcq
        setFormData(prev => ({ ...prev, type: 'mcq' }));
      }
    } catch (err) {
      console.error('Error fetching test details:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to load test details';
      setError(errorMessage);
      console.error('Full error:', err.response);
    } finally {
      setFetchingTest(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'correctOptionIndex') {
      setFormData({ ...formData, [name]: parseInt(value) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const payload = {
        text: formData.text,
        type: formData.type,
        marks: parseInt(formData.marks),
      };

      if (formData.type === 'mcq') {
        const validOptions = formData.options.filter(opt => opt.trim() !== '');
        if (validOptions.length < 2) {
          setError('MCQ must have at least 2 options');
          setLoading(false);
          return;
        }
        payload.options = validOptions;
        payload.correctOptionIndex = parseInt(formData.correctOptionIndex);
      }

      await axios.post(`/teacher/test/${testId}/question`, payload);
      setSuccess('Question added successfully!');
      setFormData({
        text: '',
        type: test?.type === 'mixed' ? 'mcq' : (test?.type || 'mcq'),
        marks: 1,
        options: ['', '', '', ''],
        correctOptionIndex: 0,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add question');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingTest) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading test details...</p>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="error-container">
        <div className="error-message">{error || 'Test not found'}</div>
        <button onClick={() => navigate('/teacher/dashboard')} className="btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  // Determine if question type selector should be shown
  const showTypeSelector = test.type === 'mixed';

  return (
    <div className="form-container">
      <div className="form-card">
        <div className="form-header">
          <div>
            <h1>Add Question to Test</h1>
            <p style={{ color: '#666', marginTop: '0.5rem' }}>
              Test: <strong>{test.title}</strong> | Type: <strong>{test.type.toUpperCase()}</strong>
            </p>
          </div>
          <button
            onClick={() => navigate('/teacher/dashboard')}
            className="btn-secondary"
          >
            Back to Dashboard
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} className="form">
          {showTypeSelector ? (
            <div className="form-group">
              <label htmlFor="type">Question Type *</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="mcq">MCQ (Multiple Choice)</option>
                <option value="subjective">Subjective</option>
              </select>
            </div>
          ) : (
            <div className="form-group">
              <label>Question Type</label>
              <div style={{ 
                padding: '0.75rem', 
                background: '#f3f4f6', 
                borderRadius: '8px',
                color: '#333',
                fontWeight: '600'
              }}>
                {test.type === 'mcq' ? 'MCQ (Multiple Choice)' : 'Subjective'}
              </div>
              <small style={{ color: '#666', marginTop: '0.25rem', display: 'block' }}>
                This test only accepts {test.type === 'mcq' ? 'MCQ' : 'Subjective'} questions
              </small>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="text">Question Text *</label>
            <textarea
              id="text"
              name="text"
              value={formData.text}
              onChange={handleChange}
              placeholder="Enter your question"
              rows="4"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="marks">Marks</label>
            <input
              type="number"
              id="marks"
              name="marks"
              value={formData.marks}
              onChange={handleChange}
              min="1"
            />
          </div>

          {formData.type === 'mcq' && (
            <>
              <div className="form-group">
                <label>Options * (At least 2 required)</label>
                {formData.options.map((option, index) => (
                  <div key={index} className="option-input">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                    />
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="correctOptionIndex"
                        value={index}
                        checked={formData.correctOptionIndex === index}
                        onChange={handleChange}
                      />
                      Correct
                    </label>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Question'}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormData({
                  text: '',
                  type: test.type === 'mixed' ? 'mcq' : (test.type || 'mcq'),
                  marks: 1,
                  options: ['', '', '', ''],
                  correctOptionIndex: 0,
                });
                setError('');
                setSuccess('');
              }}
              className="btn-secondary"
            >
              Clear Form
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
