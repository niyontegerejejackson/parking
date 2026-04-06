import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Login            from './pages/Login';
import CarForm          from './pages/CarForm';
import ParkingSlotForm  from './pages/ParkingSlotForm';
import ParkingRecordForm from './pages/ParkingRecordForm';
import BillReport       from './pages/BillReport';
import DailyReport      from './pages/DailyReport';
import Navbar           from './components/Navbar';
import ProtectedRoute   from './components/ProtectedRoute';

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route path="/cars"    element={<Layout><CarForm /></Layout>} />
          <Route path="/slots"   element={<Layout><ParkingSlotForm /></Layout>} />
          <Route path="/records" element={<Layout><ParkingRecordForm /></Layout>} />
          <Route path="/bill"    element={<Layout><BillReport /></Layout>} />
          <Route path="/reports" element={<Layout><DailyReport /></Layout>} />
          <Route path="/"        element={<Navigate to="/cars" replace />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
