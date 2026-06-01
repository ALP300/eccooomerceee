import React from 'react';
import { useApp } from '../Context/AppContext';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={18} color="#10b981" />;
      case 'warning':
        return <AlertTriangle size={18} color="#f59e0b" />;
      case 'error':
        return <XCircle size={18} color="#ef4444" />;
      default:
        return <Info size={18} color="#06b6d4" />;
    }
  };

  const getBorderColor = (type) => {
    switch (type) {
      case 'success':
        return 'rgba(16, 185, 129, 0.4)';
      case 'warning':
        return 'rgba(245, 158, 11, 0.4)';
      case 'error':
        return 'rgba(239, 68, 68, 0.4)';
      default:
        return 'rgba(6, 182, 212, 0.4)';
    }
  };

  const getBgColor = (type) => {
    switch (type) {
      case 'success':
        return 'rgba(16, 185, 129, 0.08)';
      case 'warning':
        return 'rgba(245, 158, 11, 0.08)';
      case 'error':
        return 'rgba(239, 68, 68, 0.08)';
      default:
        return 'rgba(6, 182, 212, 0.08)';
    }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 2000,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      maxWidth: '380px',
      width: '100%'
    }}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="glass"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '1rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            borderLeft: `4px solid ${toast.type === 'success' ? 'var(--success)' : toast.type === 'warning' ? 'var(--warning)' : toast.type === 'error' ? 'var(--error)' : 'var(--secondary)'}`,
            borderColor: getBorderColor(toast.type),
            background: `linear-gradient(to right, ${getBgColor(toast.type)}, var(--bg-panel))`,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
            animation: 'slideInRight 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {getIcon(toast.type)}
          </div>
          
          <div style={{ flex: 1, fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-primary)' }}>
            {toast.message}
          </div>

          <button
            onClick={() => removeToast(toast.id)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2px',
              borderRadius: '4px',
              transition: 'var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
