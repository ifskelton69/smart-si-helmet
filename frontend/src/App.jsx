import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AccidentAlertModal from './components/common/AccidentAlertModal';

import LandingPage from './pages/LandingPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import ActivateHelmetPage from './pages/ActivateHelmetPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import DashboardLayout from './components/dashboard/DashboardLayout';
import OverviewPage from './pages/dashboard/OverviewPage';
import MyHelmetPage from './pages/dashboard/MyHelmetPage';
import LiveMonitoringPage from './pages/dashboard/LiveMonitoringPage';
import EmergencyContactsPage from './pages/dashboard/EmergencyContactsPage';
import AccidentHistoryPage from './pages/dashboard/AccidentHistoryPage';
import DeviceHealthPage from './pages/dashboard/DeviceHealthPage';
import MyOrdersPage from './pages/dashboard/MyOrdersPage';
import SettingsPage from './pages/dashboard/SettingsPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
          <AccidentAlertModal />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route
              path="/orders/confirmation/:orderId"
              element={
                <ProtectedRoute>
                  <OrderConfirmationPage />
                </ProtectedRoute>
              }
            />
            <Route path="/activate" element={<ActivateHelmetPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<OverviewPage />} />
              <Route path="helmet" element={<MyHelmetPage />} />
              <Route path="monitoring" element={<LiveMonitoringPage />} />
              <Route path="contacts" element={<EmergencyContactsPage />} />
              <Route path="accidents" element={<AccidentHistoryPage />} />
              <Route path="health" element={<DeviceHealthPage />} />
              <Route path="orders" element={<MyOrdersPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
    </ThemeProvider>
  );
}
