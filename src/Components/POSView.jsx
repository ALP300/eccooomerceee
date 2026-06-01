import React, { useState } from 'react';
import { useApp } from '../Context/AppContext';
import { Search, ShoppingCart, Trash2, Plus, Minus, Check, AlertCircle } from 'lucide-react';

export default function POSView() {
  const { 
    products, 
    loading, 
    addToCart, 
    cart, 
    updateCartQuantity, 
    removeFromCart, 
    checkoutCart,
    clearCart
  } = useApp();

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // 'all', 'inStock', 'lowStock'
  const [customerName, setCustomerName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Search & Filters
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.description.toLowerCase().includes(search.toLowerCase());
    
    const matchesStock = 
      stockFilter === 'all' ? true :
      stockFilter === 'inStock' ? p.stock > 0 :
      stockFilter === 'lowStock' ? (p.stock > 0 && p.stock <= 10) : true;

    return matchesSearch && matchesStock;
  });

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const tax = subtotal * 0.18; // 18% tax
  const total = subtotal + tax;

  // Handle Checkout
  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    
    setIsProcessing(true);
    const success = await checkoutCart(customerName);
    setIsProcessing(false);
    if (success) {
      setCustomerName('');
    }
  };

  // Stock badge helper
  const getStockBadge = (stock) => {
    if (stock === 0) return <span className="badge badge-danger">Agotado</span>;
    if (stock <= 10) return <span className="badge badge-warning">Últimas {stock} un.</span>;
    return <span className="badge badge-success">{stock} Disponibles</span>;
  };

  // Image fallback helper
  const handleImageError = (e) => {
    e.target.src = "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=400";
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '1.5rem',
      alignItems: 'start'
    }} className="grid-lg-3">
      
      {/* Products Catalog Column (Span 2 in lg screens) */}
      <div style={{ gridColumn: 'span 1', display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="grid-lg-span-2">
        
        {/* Search and filters bar */}
        <div className="glass" style={{
          padding: '1.25rem',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          <div className="search-wrapper" style={{ flex: 1, minWidth: '240px' }}>
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre o descripción..."
              className="form-control search-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => setStockFilter('all')}
              className={`btn btn-sm ${stockFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Todos
            </button>
            <button
              onClick={() => setStockFilter('inStock')}
              className={`btn btn-sm ${stockFilter === 'inStock' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Con Stock
            </button>
            <button
              onClick={() => setStockFilter('lowStock')}
              className={`btn btn-sm ${stockFilter === 'lowStock' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Stock Bajo
            </button>
          </div>
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid rgba(255, 255, 255, 0.1)',
              borderTopColor: 'var(--primary)',
              borderRadius: '50%',
              display: 'inline-block',
              animation: 'pulse 1s infinite'
            }} />
            <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Cargando inventario de productos...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="glass" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: 'var(--radius-md)' }}>
            <AlertCircle size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
            <h3>No se encontraron productos</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Intenta cambiar los términos de búsqueda o filtros.
            </p>
          </div>
        ) : (
          <div className="grid-container grid-cols-1 grid-md-2 grid-lg-3" style={{ gap: '1.25rem' }}>
            {filteredProducts.map((product) => (
              <div key={product.id} className="card" style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                padding: '0',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden'
              }}>
                {/* Product Image */}
                <div style={{ position: 'relative', height: '180px', overflow: 'hidden', backgroundColor: '#131520' }}>
                  <img
                    src={product.imagen_url || 'string'}
                    alt={product.name}
                    onError={handleImageError}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 0.5s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  />
                  <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 1 }}>
                    {getStockBadge(product.stock)}
                  </div>
                </div>

                {/* Product Details */}
                <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', lineHeights: '1.2' }}>
                    {product.name}
                  </h4>
                  <p style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    height: '38px',
                    lineHeight: '1.4'
                  }}>
                    {product.description || 'Sin descripción disponible.'}
                  </p>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'between',
                    marginTop: 'auto',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-light)'
                  }}>
                    <span style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--secondary)' }}>
                      ${product.price.toFixed(2)}
                    </span>
                    
                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stock === 0}
                      className="btn btn-primary btn-sm"
                      style={{
                        padding: '0.5rem 0.9rem',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        marginLeft: 'auto'
                      }}
                    >
                      <ShoppingCart size={14} />
                      Agregar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Shopping Cart Drawer Column */}
      <div className="glass" style={{
        borderRadius: 'var(--radius-lg)',
        padding: '1.5rem',
        position: 'sticky',
        top: '100px',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        minHeight: '400px',
        maxHeight: 'calc(100vh - 140px)',
        overflowY: 'auto'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'between', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingCart size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Carrito</h3>
          </div>
          {cart.length > 0 && (
            <button 
              onClick={clearCart}
              className="btn btn-secondary btn-sm" 
              style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444' }}
            >
              Vaciar
            </button>
          )}
        </div>

        {/* Cart items list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
              <ShoppingCart size={36} strokeWidth={1.5} />
              <p style={{ fontSize: '0.9rem' }}>El carrito está vacío.</p>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Agrega productos del catálogo.</span>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} style={{
                display: 'flex',
                gap: '0.75rem',
                padding: '0.75rem',
                background: 'rgba(255,255,255,0.02)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                alignItems: 'center'
              }}>
                <img
                  src={item.product.imagen_url}
                  alt={item.product.name}
                  onError={handleImageError}
                  style={{
                    width: '45px',
                    height: '45px',
                    borderRadius: 'var(--radius-sm)',
                    objectFit: 'cover'
                  }}
                />
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <h5 style={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    color: 'var(--text-primary)'
                  }}>
                    {item.product.name}
                  </h5>
                  <span style={{ fontSize: '0.8rem', color: 'var(--secondary)', fontWeight: 600 }}>
                    ${item.product.price.toFixed(2)}
                  </span>
                </div>

                {/* Plus & Minus controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: '#0e1017', padding: '2px', borderRadius: '6px' }}>
                  <button
                    onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      width: '22px',
                      height: '22px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '4px'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                  >
                    <Minus size={12} />
                  </button>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, minWidth: '16px', textAlign: 'center' }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      width: '22px',
                      height: '22px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '4px'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                  >
                    <Plus size={12} />
                  </button>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => removeFromCart(item.product.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ef4444',
                    opacity: 0.7,
                    cursor: 'pointer',
                    padding: '4px',
                    borderRadius: '4px',
                    transition: 'var(--transition-fast)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = 0.7}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Checkout section */}
        {cart.length > 0 && (
          <form onSubmit={handleCheckout} style={{
            marginTop: 'auto',
            borderTop: '1px solid var(--border-light)',
            paddingTop: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            {/* Financial Summary */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'between', color: 'var(--text-secondary)' }}>
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'between', color: 'var(--text-secondary)' }}>
                <span>Impuesto (18% ITBIS)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div style={{
                display: 'flex', 
                justifyContent: 'between', 
                color: 'var(--text-primary)', 
                fontWeight: 700, 
                fontSize: '1.1rem',
                marginTop: '0.25rem',
                paddingTop: '0.4rem',
                borderTop: '1px dashed var(--border-light)'
              }}>
                <span>Total General</span>
                <span className="gradient-accent-text">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Customer input */}
            <div className="form-group" style={{ margin: '0' }}>
              <label className="form-label" htmlFor="customer">Nombre del Cliente</label>
              <input
                id="customer"
                type="text"
                className="form-control"
                placeholder="Cliente General"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                disabled={isProcessing}
              />
            </div>

            {/* Submit checkout */}
            <button
              type="submit"
              disabled={isProcessing}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '0.85rem',
                fontWeight: 600,
                fontSize: '1rem'
              }}
            >
              {isProcessing ? (
                <>
                  <div style={{
                    width: '18px',
                    height: '18px',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    borderTopColor: '#fff',
                    borderRadius: '50%',
                    animation: 'pulse 1s infinite',
                    display: 'inline-block'
                  }} />
                  Procesando...
                </>
              ) : (
                <>
                  <Check size={18} />
                  Confirmar Venta
                </>
              )}
            </button>
          </form>
        )}
      </div>

    </div>
  );
}
