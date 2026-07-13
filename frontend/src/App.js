import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './Login';
import Dashboard from './Dashboard';
import BatchManagement from './BatchManagement';
import UserManagement from './UserManagement';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/batches" element={<BatchManagement />} />
        <Route path="/users" element={<UserManagement />} />
      </Routes>
    </Router>
  );
}
export default App;