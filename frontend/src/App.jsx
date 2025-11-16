import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import CreateTest from './pages/admin/CreateTest';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import AddQuestions from './pages/teacher/AddQuestions';
import StudentDashboard from './pages/student/StudentDashboard';
import AttemptTest from './pages/student/AttemptTest';
import TestResult from './pages/student/TestResult';
import './App.css';

function AppRoutes() {
  const { user } = useContext(AuthContext);

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={`/${user.role}/dashboard`} replace /> : <Login />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to={`/${user.role}/dashboard`} replace /> : <Register />}
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/create-test"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <CreateTest />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/dashboard"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <TeacherDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/add-questions/:testId"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <AddQuestions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/attempt-test/:testId"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <AttemptTest />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/test-result/:testId"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <TestResult />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app">
          <Navbar />
          <AppRoutes />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
