import React, { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/react';
import { Toaster } from 'react-hot-toast';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import LoadingScreen from './components/common/LoadingScreen';
import HomePage from './pages/HomePage';
import BookingPage from './pages/BookingPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import { setClerkTokenGetter } from './services/api';

function MainLayout() {
  const [currentView, setCurrentView] = useState('home');
  const [initialLoading, setInitialLoading] = useState(true);

  // Real Clerk User Authentication
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const { isAdmin, language, theme } = useApp();

  useEffect(() => {
    setClerkTokenGetter(isSignedIn ? getToken : null);
    return () => setClerkTokenGetter(null);
  }, [isSignedIn, getToken]);

  useEffect(() => {
    // Clear any previous mock user from storage
    localStorage.removeItem('ayadati_mock_user');

    // Show initial professional loading screen
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  // Sync the verified Clerk account to MongoDB
  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      getToken()
        .then(async (token) => {
          if (!token) return;
          const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/users/sync`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          });
          if (!response.ok) {
            throw new Error('تعذر مزامنة بيانات الحساب');
          }
        })
        .catch((error) => {
          console.warn('تعذر مزامنة بيانات الحساب:', error.message);
        });
    }
  }, [isLoaded, isSignedIn, user, getToken]);

  // If a regular user tries to navigate to admin, redirect them immediately to home!
  useEffect(() => {
    if (currentView === 'admin' && !isAdmin) {
      setCurrentView('home');
    }
  }, [currentView, isAdmin]);

  // Show professional loading screen
  if (initialLoading) {
    return <LoadingScreen message="جاري تهيئة عيادتي الذكية..." />;
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-arabic selection:bg-brand-500 selection:text-white transition-colors duration-200"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '14px',
            background: theme === 'dark' ? '#1e293b' : '#ffffff',
            color: theme === 'dark' ? '#f8fafc' : '#0f172a',
            border: theme === 'dark' ? '1px solid #334155' : '1px solid #e2e8f0',
            direction: language === 'ar' ? 'rtl' : 'ltr',
            fontWeight: 600,
            fontSize: '14px',
          },
        }}
      />
      {/* Top Navigation with Real Clerk Authentication & Role-Based Tabs */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        clerkUser={user}
        isClerkLoaded={isLoaded}
        isSignedIn={isSignedIn}
      />

      {/* Main Page Body */}
      <main className="flex-1">
        {currentView === 'home' && <HomePage setCurrentView={setCurrentView} />}
        {currentView === 'booking' && (
          <BookingPage
            clerkUser={user}
            isSignedIn={isSignedIn}
            setCurrentView={setCurrentView}
          />
        )}
        {currentView === 'my-appointments' && (
          <MyAppointmentsPage
            clerkUser={user}
            isSignedIn={isSignedIn}
            setCurrentView={setCurrentView}
          />
        )}
        {/* Admin Dashboard: Strictly Rendered ONLY for Admins */}
        {currentView === 'admin' && isAdmin && (
          <AdminDashboardPage clerkUser={user} />
        )}
      </main>

      {/* Footer */}
      <Footer setCurrentView={setCurrentView} />
    </div>
  );
}

export default function App() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();

  return (
    <AppProvider clerkUser={user} isClerkLoaded={isLoaded} getClerkToken={getToken}>
      <Toaster position="top-center" reverseOrder={false} />
      <MainLayout />
    </AppProvider>
  );
}
