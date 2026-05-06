import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

import Dashboard from './pages/Dashboard';
import Masters from './pages/Masters';
import Attendance from './pages/Attendance';
import Report from './pages/Report';
import TimeClaim from './pages/TimeClaim';
import Analysis from './pages/Analysis';
import Login from './pages/Login';
import RegisterEmployee from './pages/RegisterEmployee';



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register-employee" element={<RegisterEmployee />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path='dashboard' element={<Dashboard />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="timeclaim" element={<TimeClaim />} />
            <Route path="time-claim" element={<TimeClaim />} />

            <Route path="masters" element={<AdminRoute><Masters /></AdminRoute>} />
            <Route path="report" element={<AdminRoute><Report /></AdminRoute>} />
            <Route path="analysis" element={<AdminRoute><Analysis /></AdminRoute>} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
