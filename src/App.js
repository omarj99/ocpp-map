import './App.css';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import EVChargingManagement from './ChargerManagement';
import MapView from './modules/ChargerMangment/MapView';
import TransactionManagement from './TransactionManagement';
import UserManagementModern from './UserManagementModern';
import FeedbackPage from './FeedbackPage';
import Dashboard from './Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import ChargerMap from './modules/ChargerMangment/ChargerMap';

function App() {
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
            <ChargerMap />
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
      </Routes>
    </>
  );
}

export default App;
