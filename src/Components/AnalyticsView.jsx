import React, { useState } from 'react';
import { useApp } from '../Context/AppContext';
import { DollarSign, ShoppingCart, Calendar, Users, ChevronDown, ChevronUp, BarChart3, AlertCircle } from 'lucide-react';

export default function AnalyticsView() {
  const { sales } = useApp();
  const [expandedSaleId, setExpandedSaleId] = useState(null);

  // 1. Calculate general financial metrics
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const salesCount = sales.length;
  const averageTicket = salesCount > 0 ? totalRevenue / salesCount : 0;
  
  const totalItemsSold = sales.reduce((sum, s) => {
    return sum + s.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);

  // 2. Calculate top-selling products
  const productSalesMap = {};
  sales.forEach(sale => {
    sale.items.forEach(item => {
      if (!productSalesMap[item.id]) {
        productSalesMap[item.id] = { name: item.name, quantity: 0, revenue: 0 };
      }
      productSalesMap[item.id].quantity += item.quantity;
      productSalesMap[item.id].revenue += item.price * item.quantity;
    });
  });

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const maxQuantitySold = topProducts.length > 0 ? Math.max(...topProducts.map(p => p.quantity)) : 1;

  // Toggle detail view
  const toggleSaleExpand = (id) => {
    setExpandedSaleId(expandedSaleId === id ? null : id);
  };

  // Format date helper
  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Metrics Row (KPIs) */}
      <div className="grid-container grid-cols-1 grid-md-2 grid-lg-4" style={{ gap: '1.25rem' }}>
        {/* Total Revenue */}
        <div className="card glass" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(6, 182, 212, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--secondary)',
            boxShadow: '0 4px 10px rgba(6, 182, 212, 0.15)'
          }}>
            <DollarSign size={24} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Ingresos Totales</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '2px', color: 'var(--text-primary)' }}>
              ${totalRevenue.toFixed(2)}
            </h3>
          </div>
        </div>

        {/* Sales Volume */}
        <div className="card glass" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(139, 92, 246, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)',
            boxShadow: '0 4px 10px rgba(139, 92, 246, 0.15)'
          }}>
            <ShoppingCart size={24} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Transacciones</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '2px', color: 'var(--text-primary)' }}>
              {salesCount}
            </h3>
          </div>
        </div>

        {/* Average basket size */}
        <div className="card glass" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(236, 72, 153, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-pink)',
            boxShadow: '0 4px 10px rgba(236, 72, 153, 0.15)'
          }}>
            <Users size={24} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Ticket Promedio</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '2px', color: 'var(--text-primary)' }}>
              ${averageTicket.toFixed(2)}
            </h3>
          </div>
        </div>

        {/* Quantities sold */}
        <div className="card glass" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(16, 185, 129, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--success)',
            boxShadow: '0 4px 10px rgba(16, 185, 129, 0.15)'
          }}>
            <Calendar size={24} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Artículos Vendidos</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '2px', color: 'var(--text-primary)' }}>
              {totalItemsSold}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Charts & History section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '1.5rem'
      }} className="grid-cols-1 grid-lg-3">

        {/* Top Products CSS Chart Column (1/3 of screen) */}
        <div className="card glass" style={{
          padding: '1.5rem',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          height: 'fit-content'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
            <BarChart3 size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Top 5 Más Vendidos</h3>
          </div>

          {topProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.9rem' }}>Aún no hay transacciones registradas.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '0.5rem' }}>
              {topProducts.map((prod, index) => {
                const percentage = (prod.quantity / maxQuantitySold) * 100;
                return (
                  <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'between', fontSize: '0.85rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>
                        {prod.name}
                      </span>
                      <span style={{ color: 'var(--secondary)', fontWeight: 700 }}>
                        {prod.quantity} un.
                      </span>
                    </div>
                    {/* Visual Bar Meter */}
                    <div style={{
                      width: '100%',
                      height: '8px',
                      backgroundColor: 'rgba(255,255,255,0.04)',
                      borderRadius: '50px',
                      overflow: 'hidden',
                      border: '1px solid var(--border-light)'
                    }}>
                      <div style={{
                        width: `${percentage}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)',
                        borderRadius: '50px',
                        boxShadow: '0 0 10px rgba(6, 182, 212, 0.4)',
                        transition: 'width 1s ease-out'
                      }} />
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Ingresos: ${prod.revenue.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ledger Transaction History Column (2/3 of screen) */}
        <div className="card glass grid-lg-span-2" style={{
          padding: '1.5rem',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
            <Calendar size={20} color="var(--secondary)" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Registro de Transacciones</h3>
          </div>

          {sales.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
              <AlertCircle size={40} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
              <p style={{ fontSize: '0.9rem' }}>No se han registrado ventas todavía.</p>
              <span style={{ fontSize: '0.8rem' }}>Realiza una venta en el Punto de Venta para comenzar.</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {sales.map((sale) => {
                const isExpanded = expandedSaleId === sale.id;
                const itemsCount = sale.items.reduce((sum, item) => sum + item.quantity, 0);

                return (
                  <div key={sale.id} className="glass" style={{
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    border: '1px solid var(--border-light)',
                    background: 'rgba(16, 18, 27, 0.25)',
                    transition: 'var(--transition-fast)'
                  }}>
                    {/* Summary row */}
                    <div 
                      onClick={() => toggleSaleExpand(sale.id)}
                      style={{
                        padding: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'between',
                        cursor: 'pointer',
                        flexWrap: 'wrap',
                        gap: '1rem'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <div style={{ textAlign: 'left' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>{sale.id}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.75rem' }}>
                          {formatDate(sale.date)}
                        </span>
                        <div style={{ fontSize: '0.9rem', marginTop: '2px', fontWeight: 500, color: 'var(--text-primary)' }}>
                          Cliente: {sale.customer}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginLeft: 'auto' }}>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>
                            {itemsCount} {itemsCount === 1 ? 'artículo' : 'artículos'}
                          </span>
                          <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--success)' }}>
                            ${sale.total.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          {isExpanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
                        </div>
                      </div>
                    </div>

                    {/* Expandable Invoice Details */}
                    {isExpanded && (
                      <div style={{
                        padding: '1rem',
                        borderTop: '1px solid var(--border-light)',
                        background: 'rgba(9, 10, 15, 0.5)',
                        animation: 'slideUp 0.2s ease-out'
                      }}>
                        <h5 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', textAlign: 'left' }}>
                          Detalle de Factura
                        </h5>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          {sale.items.map((item, idx) => (
                            <div key={idx} style={{
                              display: 'flex',
                              justifyContent: 'between',
                              fontSize: '0.85rem',
                              paddingBottom: '0.4rem',
                              borderBottom: idx === sale.items.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)'
                            }}>
                              <span style={{ color: 'var(--text-primary)', textAlign: 'left' }}>
                                {item.name} <span style={{ color: 'var(--text-muted)' }}>x {item.quantity}</span>
                              </span>
                              <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                                ${(item.price * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
