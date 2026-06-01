import React from 'react';
import { useApp } from '../Context/AppContext';
import { ShoppingBag, Database, BarChart3, TrendingUp } from 'lucide-react';

export default function Navbar() {
  const { activeTab, setActiveTab, cart, error } = useApp();

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '1rem 2rem',
      borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'between',
      flexWrap: 'wrap',
      gap: '1rem',
      boxShadow: 'var(--shadow-md)',
      marginBottom: '1rem',
      borderTop: 'none'
    }}>
      {/* Brand logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => setActiveTab('pos')}>
        <div style={{
          background: 'linear-gradient(135deg, var(--secondary) 0%, var(--primary) 100%)',
          width: '40px',
          height: '40px',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
        }}>
          <TrendingUp size={22} color="#fff" />
        </div>
        <div>
          <span className="gradient-accent-text" style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '0.05em' }}>
            TU VENTA
          </span>
          <span style={{ fontSize: '0.7rem', display: 'block', color: 'var(--text-muted)', fontWeight: 500, marginTop: '-3px' }}>
            POS & INVENTORY SYSTEM
          </span>
        </div>
      </div>

      {/* Tabs navigation buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
        <button
          className={`btn ${activeTab === 'pos' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('pos')}
          style={{ gap: '0.5rem', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-md)' }}
        >
          <ShoppingBag size={18} />
          <span style={{ display: 'inline' }}>Punto de Venta</span>
          {totalCartItems > 0 && (
            <span style={{
              background: activeTab === 'pos' ? '#fff' : 'var(--primary)',
              color: activeTab === 'pos' ? 'var(--primary)' : '#fff',
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '0.15rem 0.5rem',
              borderRadius: '50px',
              marginLeft: '0.25rem',
              boxShadow: 'var(--shadow-sm)'
            }}>
              {totalCartItems}
            </span>
          )}
        </button>

        <button
          className={`btn ${activeTab === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('admin')}
          style={{ gap: '0.5rem', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-md)' }}
        >
          <Database size={18} />
          <span>Inventario</span>
        </button>

        <button
          className={`btn ${activeTab === 'analytics' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('analytics')}
          style={{ gap: '0.5rem', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-md)' }}
        >
          <BarChart3 size={18} />
          <span>Reportes</span>
        </button>
      </div>

      {/* Live status badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border-light)' }}>
        <div style={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          backgroundColor: error ? 'var(--warning)' : 'var(--success)',
          boxShadow: error ? '0 0 10px var(--warning)' : '0 0 10px var(--success)',
          animation: 'pulse 2s infinite'
        }} />
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {error ? 'Modo Offline' : 'Servidor Online'}
        </span>
      </div>
    </nav>
  );
}
