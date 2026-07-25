import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import DashboardLayout from '../layout/DashboardLayout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Repairs from '../pages/Repairs';
import Expenses from '../pages/Expenses';
import SuperAdmin from '../pages/SuperAdmin';

export default function AppRoutes() {
  const { user } = useContext(AuthContext);

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/repairs" element={<Repairs />} />
        <Route path="/expenses" element={<Expenses />} />
        {user.role === 'Super Admin' && (
          <Route path="/super-admin" element={<SuperAdmin />} />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </DashboardLayout>
  );
}