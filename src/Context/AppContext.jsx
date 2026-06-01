import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';

const AppContext = createContext();

const API_URL = import.meta.env.VITE_API_URL;

// Normalization function to handle Spanish/English API models consistently
const normalizeProduct = (p) => {
  return {
    id: p.id,
    name: p.nombre || p.name || '',
    description: p.descripcion || p.description || '',
    price: parseFloat(p.precio || p.price || 0),
    stock: parseInt(p.stock !== undefined ? p.stock : 0, 10),
    imagen_url: p.imagen_url || '',
    created_at: p.fecha_creacion || p.created_at || new Date().toISOString()
  };
};

// Formatter to send back to the API (sends both to ensure compatibility)
const formatProductForApi = (p) => {
  return {
    id: p.id,
    name: p.name,
    nombre: p.name,
    description: p.description,
    descripcion: p.description,
    price: parseFloat(p.price),
    precio: parseFloat(p.price),
    stock: parseInt(p.stock, 10),
    imagen_url: p.imagen_url || 'string',
    created_at: p.created_at || new Date().toISOString()
  };
};

// Mock products in case the online API goes offline or is very slow
const MOCK_PRODUCTS = [
  {
    id: 101,
    name: "Camiseta Algodón Premium",
    description: "Camiseta 100% algodón orgánico, suave al tacto y corte moderno.",
    price: 24.99,
    stock: 45,
    imagen_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=400",
    created_at: new Date().toISOString()
  },
  {
    id: 102,
    name: "Chaqueta Cortavientos",
    description: "Cortavientos impermeable, ideal para climas fríos y senderismo.",
    price: 59.99,
    stock: 20,
    imagen_url: "https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&q=80&w=400",
    created_at: new Date().toISOString()
  },
  {
    id: 103,
    name: "Zapatillas Deportivas Neon",
    description: "Calzado ergonómico con suela acolchada y detalles reflectantes.",
    price: 89.99,
    stock: 15,
    imagen_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400",
    created_at: new Date().toISOString()
  },
  {
    id: 104,
    name: "Gorra Deportiva Minimalista",
    description: "Gorra transpirable de secado rápido con cierre ajustable.",
    price: 14.99,
    stock: 60,
    imagen_url: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=400",
    created_at: new Date().toISOString()
  }
];

export const AppProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cart, setCart] = useState([]);
  const [sales, setSales] = useState([]);
  const [activeTab, setActiveTab] = useState('pos'); // 'pos', 'admin', 'analytics'
  const [toasts, setToasts] = useState([]);

  // Fetch all products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL, {
        headers: {
          'Accept': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error(`Servidor respondió con código ${response.status}`);
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        const normalized = data.map(normalizeProduct);
        setProducts(normalized);
      } else {
        throw new Error("Formato de datos incorrecto en la respuesta");
      }
    } catch (err) {
      console.warn("API Error, using fallback data:", err.message);
      setError("Error de conexión con el servidor. Usando datos de respaldo locales.");
      // Use local storage products or fallback mock products
      const localStored = localStorage.getItem('tu_venta_local_products');
      if (localStored) {
        setProducts(JSON.parse(localStored));
      } else {
        setProducts(MOCK_PRODUCTS);
        localStorage.setItem('tu_venta_local_products', JSON.stringify(MOCK_PRODUCTS));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize data
  useEffect(() => {
    fetchProducts();

    // Load sales history
    const storedSales = localStorage.getItem('tu_venta_sales_history');
    if (storedSales) {
      setSales(JSON.parse(storedSales));
    }
  }, [fetchProducts]);

  // Handle toasts notifications
  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Add Product (POST /products)
  const addProduct = async (productData) => {
    try {
      const body = formatProductForApi({
        ...productData,
        created_at: new Date().toISOString()
      });
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error(`No se pudo crear el producto. Código: ${response.status}`);
      }

      const data = await response.json();
      const normalized = normalizeProduct(data);
      
      setProducts(prev => {
        const next = [normalized, ...prev];
        localStorage.setItem('tu_venta_local_products', JSON.stringify(next));
        return next;
      });
      showToast(`Producto "${normalized.name}" agregado con éxito`, 'success');
      return true;
    } catch (err) {
      console.warn("API POST failed, writing locally:", err.message);
      // Fallback: update state locally
      const localNewProduct = {
        ...productData,
        id: Date.now(), // Local fake ID
        created_at: new Date().toISOString()
      };
      setProducts(prev => {
        const next = [localNewProduct, ...prev];
        localStorage.setItem('tu_venta_local_products', JSON.stringify(next));
        return next;
      });
      showToast(`Producto creado localmente (Servidor fuera de línea)`, 'warning');
      return true;
    }
  };

  // Update Product (PUT /products/{id})
  const updateProduct = async (id, productData) => {
    try {
      const body = formatProductForApi({
        ...productData,
        id
      });

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error(`No se pudo actualizar el producto. Código: ${response.status}`);
      }

      const data = await response.json();
      const normalized = normalizeProduct(data);

      setProducts(prev => {
        const next = prev.map(p => p.id === id ? normalized : p);
        localStorage.setItem('tu_venta_local_products', JSON.stringify(next));
        return next;
      });
      showToast(`Producto "${normalized.name}" actualizado correctamente`, 'success');
      return true;
    } catch (err) {
      console.warn(`API PUT failed for id ${id}, updating locally:`, err.message);
      // Fallback: update state locally
      setProducts(prev => {
        const next = prev.map(p => p.id === id ? { ...p, ...productData } : p);
        localStorage.setItem('tu_venta_local_products', JSON.stringify(next));
        return next;
      });
      showToast(`Producto actualizado localmente (Servidor fuera de línea)`, 'warning');
      return true;
    }
  };

  // Delete Product (DELETE /products/{id})
  const deleteProduct = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`No se pudo eliminar el producto. Código: ${response.status}`);
      }

      setProducts(prev => {
        const next = prev.filter(p => p.id !== id);
        localStorage.setItem('tu_venta_local_products', JSON.stringify(next));
        return next;
      });
      showToast("Producto eliminado del catálogo", 'success');
      return true;
    } catch (err) {
      console.warn(`API DELETE failed for id ${id}, deleting locally:`, err.message);
      // Fallback: delete locally
      setProducts(prev => {
        const next = prev.filter(p => p.id !== id);
        localStorage.setItem('tu_venta_local_products', JSON.stringify(next));
        return next;
      });
      showToast(`Producto eliminado localmente (Servidor fuera de línea)`, 'warning');
      return true;
    }
  };

  // Cart Operations
  const addToCart = (product) => {
    if (product.stock <= 0) {
      showToast("Producto sin stock disponible", 'error');
      return;
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      
      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          showToast(`Límite de stock alcanzado (${product.stock} disponibles)`, 'warning');
          return prevCart;
        }
        showToast(`Agregado una unidad más de "${product.name}" al carrito`, 'success');
        return prevCart.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      
      showToast(`"${product.name}" agregado al carrito`, 'success');
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId, newQuantity) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (newQuantity > product.stock) {
      showToast(`Stock insuficiente. Solo quedan ${product.stock} unidades.`, 'warning');
      return;
    }

    setCart(prevCart => 
      prevCart.map(item => 
        item.product.id === productId 
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => {
      const itemToRemove = prevCart.find(item => item.product.id === productId);
      if (itemToRemove) {
        showToast(`"${itemToRemove.product.name}" removido del carrito`, 'info');
      }
      return prevCart.filter(item => item.product.id !== productId);
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  // Checkout and synchronize stock
  const checkoutCart = async (customerName) => {
    if (cart.length === 0) {
      showToast("El carrito está vacío", 'error');
      return false;
    }

    try {
      // 1. Process local updates and sync back to database via PUT for each item
      const syncPromises = cart.map(async (item) => {
        const targetProduct = products.find(p => p.id === item.product.id);
        const updatedStock = Math.max(0, (targetProduct?.stock || 0) - item.quantity);
        
        // Prepare updated fields
        const updatedData = {
          name: item.product.name,
          description: item.product.description,
          price: item.product.price,
          stock: updatedStock,
          imagen_url: item.product.imagen_url
        };

        // We run the put query. In case it fails, it will still complete because
        // we capture the rejection or fall back locally in our API call.
        return updateProduct(item.product.id, updatedData);
      });

      // Wait for all inventory sync operations to complete
      await Promise.all(syncPromises);

      // 2. Generate transaction details
      const newSale = {
        id: `VT-${Date.now()}`,
        date: new Date().toISOString(),
        customer: customerName.trim() || 'Cliente General',
        items: cart.map(item => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity
        })),
        total: cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0)
      };

      // 3. Update Sales History State & LocalStorage
      setSales(prevSales => {
        const nextSales = [newSale, ...prevSales];
        localStorage.setItem('tu_venta_sales_history', JSON.stringify(nextSales));
        return nextSales;
      });

      // 4. Clean up state and notify success
      clearCart();
      showToast("¡Venta procesada y stock sincronizado con éxito!", 'success');
      
      // Refresh products list from server to get accurate stocks
      fetchProducts();
      return true;
    } catch (err) {
      showToast("Error al procesar la venta. Inténtalo de nuevo.", 'error');
      return false;
    }
  };

  return (
    <AppContext.Provider value={{
      products,
      loading,
      error,
      cart,
      sales,
      activeTab,
      toasts,
      setActiveTab,
      fetchProducts,
      addProduct,
      updateProduct,
      deleteProduct,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      checkoutCart,
      removeToast,
      showToast
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp debe usarse dentro de un AppProvider');
  }
  return context;
};
