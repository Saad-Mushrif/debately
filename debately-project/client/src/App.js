import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Register from './pages/Register';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/AdminDashboard';
import JudgeDashboard from './pages/JudgeDashboard';
import DebaterDashboard from './pages/DebaterDashboard';
import LiveChamber from './pages/LiveChamber';
import TournamentResults from './pages/TournamentResults';

function App() {
  return (
    <Router>
      <div className="App font-sans bg-paper text-ink min-h-screen selection:bg-rust selection:text-white">
        
        <Navbar />

        <div className="w-full"> 
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/judge-dashboard" element={<ProtectedRoute allowedRoles={['Judge']}><JudgeDashboard /></ProtectedRoute>} />
            <Route path="/debater-dashboard" element={<ProtectedRoute allowedRoles={['Debater']}><DebaterDashboard /></ProtectedRoute>} />
            
            <Route path="/archives" element={<ProtectedRoute allowedRoles={['Admin', 'Judge', 'Debater']}><TournamentResults /></ProtectedRoute>} />
            <Route path="/chamber/:roomId" element={<ProtectedRoute allowedRoles={['Admin', 'Judge', 'Debater']}><LiveChamber /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;