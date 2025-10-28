import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import EVChargingManagement from './ChargerManagement';
import MapView from './modules/ChargerMangment/MapView';
import TransactionManagement from './TransactionManagement';
import UserManagementModern from './UserManagementModern';
import FeedbackPage from './FeedbackPage';
import Dashboard from './Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import ChargerMap from './modules/ChargerMangment/ChargerMap';
import Login from './Login';
import Register from './Register';

function App() {
  // Example: check if user is authenticated
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={
          <ProtectedRoute>
            <Dashboard />  {/* Make Dashboard the default route */}
          </ProtectedRoute>
        } />
        <Route path="/chargers" element={
          <ProtectedRoute>
            <EVChargingManagement />
          </ProtectedRoute>
        } />
        <Route path="/map" element={
          <ProtectedRoute>
            <MapView />
          </ProtectedRoute>
        } />
        <Route path="/transactions" element={
          <ProtectedRoute>
            <TransactionManagement />
          </ProtectedRoute>
        } />
        <Route path="/users" element={
          <ProtectedRoute>
            <UserManagementModern />
          </ProtectedRoute>
        } />
        <Route path="/feedback" element={
          <ProtectedRoute>
            <FeedbackPage />
          </ProtectedRoute>
        } />
        {/* Add Login and Register routes */}
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/" replace /> : <Login />
        } />
        <Route path="/register" element={
          isAuthenticated ? <Navigate to="/" replace /> : <Register />
        } />
      </Routes>
    </>
  );
}

export default App;
