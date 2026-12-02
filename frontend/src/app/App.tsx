import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from './hooks';
import { loadSettings, loadTransactions, loadCategories } from './store';
import { AppLayout } from './AppLayout';

const Dashboard = React.lazy(() => import('../features/dashboard/Dashboard'));
const Transactions = React.lazy(() => import('../features/transactions/Transactions'));
const Analytics = React.lazy(() => import('../features/analytics/Analytics'));
const SmsImport = React.lazy(() => import('../features/sms-import/SmsImport'));
const Privacy = React.lazy(() => import('../features/privacy/Privacy'));
const Settings = React.lazy(() => import('../features/settings/Settings'));

function ThemeInitializer() {
  const dispatch = useAppDispatch();
  const { theme } = useAppSelector((state) => state.settings);

  useEffect(() => {
    dispatch(loadSettings());
  }, [dispatch]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    dispatch(loadCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(loadTransactions());
  }, [dispatch]);

  return null;
}

export function App() {
  return (
    <React.Fragment>
      <ThemeInitializer />
      <AppLayout>
        <React.Suspense fallback={<div>Loading...</div>}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/import" element={<SmsImport />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </React.Suspense>
      </AppLayout>
    </React.Fragment>
  );
}

export default App;