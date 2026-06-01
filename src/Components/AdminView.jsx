import React, { useState } from 'react';
import { useApp } from '../Context/AppContext';
import { Plus, Edit2, Trash2, X, Image as ImageIcon, AlertCircle } from 'lucide-react';

export default function AdminView() {
  const { products, addProduct, updateProduct, deleteProduct, loading } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null); // null = Add, object = Edit
  const [productToDelete, setProductToDelete] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Open Modal for Add
  const handleOpenAdd = () => {
    setSelectedProduct(null);
    setName('');
    setDescription('');
    setPrice('');
    setStock('');
    setImageUrl('');
    setModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (p) => {
    setSelectedProduct(p);
    setName(p.name);
    setDescription(p.description);
    setPrice(p.price.toString());
    setStock(p.stock.toString());
    setImageUrl(p.imagen_url);
    setModalOpen(true);
  };

  // Handle Form Submit (Add / Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !price || !stock) return;

    setIsSubmitting(true);

    const productData = {
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      stock: parseInt(stock, 10),
      imagen_url: imageUrl.trim() || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=400'
    };

    let success = false;
    if (selectedProduct) {
      success = await updateProduct(selectedProduct.id, productData);
    } else {
      success = await addProduct(productData);
    }

    setIsSubmitting(false);

    if (success) {
      setModalOpen(false);
    }
  };

  // Open Delete Confirmation
  const handleOpenDelete = (p) => {
    setProductToDelete(p);
    setDeleteConfirmOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsSubmitting(true);
    await deleteProduct(productToDelete.id);
    setIsSubmitting(false);
    setDeleteConfirmOpen(false);
    setProductToDelete(null);
  };

  // Helper fallback image
  const handleImageError = (e) => {
    e.target.src = "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=400";
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header Panel */}
      <div className="glass" style={{
        padding: '1.5rem',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Inventario de Productos</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Control total de productos. Agrega, edita y elimina items del catálogo en tiempo real.
          </p>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="btn btn-primary"
          style={{ padding: '0.65rem 1.25rem' }}
        >
          <Plus size={18} />
          <span>Agregar Producto</span>
        </button>
      </div>

      {/* Main Table / Grid list */}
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
      ) : products.length === 0 ? (
        <div className="glass" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: 'var(--radius-md)' }}>
          <AlertCircle size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3>Inventario Vacío</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
            No hay ningún producto disponible en la base de datos de Render.
          </p>
          <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">Crear Primer Producto</button>
        </div>
      ) : (
        <div className="table-responsive glass">
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Imagen</th>
                <th>Nombre del Producto</th>
                <th>Descripción</th>
                <th style={{ width: '120px' }}>Precio</th>
                <th style={{ width: '120px' }}>Stock</th>
                <th style={{ width: '120px', textAlignment: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  {/* Image */}
                  <td>
                    <img
                      src={product.imagen_url}
                      alt={product.name}
                      onError={handleImageError}
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: 'var(--radius-sm)',
                        objectFit: 'cover',
                        border: '1px solid var(--border-light)',
                        backgroundColor: '#131520'
                      }}
                    />
                  </td>
                  {/* Name */}
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {product.name}
                  </td>
                  {/* Description */}
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {product.description || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Sin descripción</span>}
                  </td>
                  {/* Price */}
                  <td style={{ fontWeight: 600, color: 'var(--secondary)' }}>
                    ${product.price.toFixed(2)}
                  </td>
                  {/* Stock with conditional color */}
                  <td>
                    {product.stock === 0 ? (
                      <span className="badge badge-danger">Agotado</span>
                    ) : product.stock <= 10 ? (
                      <span className="badge badge-warning">{product.stock} Crítico</span>
                    ) : (
                      <span className="badge badge-success">{product.stock} Unidades</span>
                    )}
                  </td>
                  {/* Action buttons */}
                  <td style={{ textAlignment: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-start' }}>
                      <button
                        onClick={() => handleOpenEdit(product)}
                        className="btn btn-icon-only"
                        style={{ width: '32px', height: '32px' }}
                        title="Editar Producto"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleOpenDelete(product)}
                        className="btn btn-icon-only"
                        style={{ width: '32px', height: '32px', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' }}
                        title="Eliminar Producto"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal Overlay */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-container">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                {selectedProduct ? 'Editar Producto' : 'Nuevo Producto'}
              </h3>
              <button 
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="pname">Nombre del Producto *</label>
                  <input
                    id="pname"
                    type="text"
                    required
                    className="form-control"
                    placeholder="Ej. Camiseta Deportiva"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="pdesc">Descripción</label>
                  <textarea
                    id="pdesc"
                    className="form-control"
                    placeholder="Detalles sobre el producto..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="pprice">Precio ($) *</label>
                    <input
                      id="pprice"
                      type="number"
                      required
                      step="0.01"
                      min="0"
                      className="form-control"
                      placeholder="0.00"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="pstock">Stock Inicial *</label>
                    <input
                      id="pstock"
                      type="number"
                      required
                      min="0"
                      className="form-control"
                      placeholder="0"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="pimage">URL de la Imagen</label>
                  <input
                    id="pimage"
                    type="url"
                    className="form-control"
                    placeholder="https://ejemplo.com/imagen.jpg"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                {/* Live Image Preview panel */}
                <div style={{
                  marginTop: '1rem',
                  padding: '1rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.01)',
                  border: '1px dashed var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem'
                }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '8px',
                    backgroundColor: '#131520',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    border: '1px solid var(--border-light)'
                  }}>
                    {imageUrl ? (
                      <img 
                        src={imageUrl} 
                        alt="Previsualización" 
                        onError={handleImageError}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    ) : (
                      <ImageIcon size={24} color="var(--text-muted)" />
                    )}
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                      Previsualización de Imagen
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {imageUrl ? 'Imagen cargada dinámicamente' : 'Introduce una URL para ver la vista previa'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Guardando...' : 'Guardar Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal Overlay */}
      {deleteConfirmOpen && (
        <div className="modal-backdrop">
          <div className="modal-container" style={{ maxWidth: '400px' }}>
            <div className="modal-header" style={{ borderBottom: 'none', paddingBottom: '0.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={20} />
                ¿Confirmar Eliminación?
              </h3>
            </div>
            <div className="modal-body" style={{ padding: '0.5rem 1.5rem 1.5rem 1.5rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.4' }}>
                ¿Estás seguro de que deseas eliminar permanentemente el producto <strong>"{productToDelete?.name}"</strong>?
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem', fontStyle: 'italic' }}>
                Esta acción no se puede deshacer y el producto se eliminará de la base de datos de Render.
              </p>
            </div>
            <div className="modal-footer" style={{ borderTop: 'none', background: 'none' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setDeleteConfirmOpen(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Eliminando...' : 'Eliminar Permanentemente'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
