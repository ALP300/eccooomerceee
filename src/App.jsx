import React from 'react';
import { AppProvider, useApp } from './Context/AppContext';
import Navbar from './Components/Navbar';
import Toast from './Components/Toast';
import POSView from './Components/POSView';
import AdminView from './Components/AdminView';
import AnalyticsView from './Components/AnalyticsView';

function AppContent() {
  const { activeTab } = useApp();

  // Route-like dynamic view switcher
  const renderView = () => {
    switch (activeTab) {
      case 'pos':
        return <POSView />;
      case 'admin':
        return <AdminView />;
      case 'analytics':
        return <AnalyticsView />;
      default:
        return <POSView />;
    }
  };

  return (
    <div className="app-container">
      <Navbar />
      
      {/* Main active container view */}
      <main style={{
        marginTop: '1.5rem',
        animation: 'fadeIn 0.3s ease-out',
        minHeight: 'calc(100vh - 160px)'
      }}>
        {renderView()}
      </main>

      {/* Floating Animated Toasts Notification Stack */}
      <Toast />

      {/* Elegant footer */}
      <footer style={{
        marginTop: '3rem',
        paddingTop: '1.5rem',
        borderTop: '1px solid var(--border-light)',
        textAlign: 'center',
        fontSize: '0.8rem',
        color: 'var(--text-muted)'
      }}>
        <p>&copy; {new Date().getFullYear()} <strong>TU VENTA</strong> - Sistema de Punto de Venta e Inventario Premium.</p>
        <p style={{ marginTop: '0.25rem', fontSize: '0.75rem' }}>Conectado a la API de Inventario Render.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
