import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, ArrowUpRight } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/ToastProvider';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const addToast = useToast();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category_id: ''
  });

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories')
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch (err) {
      addToast('Failed to fetch data', 'error');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price,
        category_id: product.category_id
      });
    } else {
      setEditingProduct(null);
      setFormData({ name: '', description: '', price: '', category_id: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.price < 0) {
      addToast('Price cannot be negative', 'error');
      return;
    }
    
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, formData);
        addToast('Product updated successfully');
      } else {
        await api.post('/products', formData);
        addToast('Product created successfully');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      addToast(err.response?.data?.error || 'An error occurred', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        addToast('Product deleted successfully');
        fetchData();
      } catch (err) {
        addToast('Failed to delete product', 'error');
      }
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory ? p.category_id.toString() === filterCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      {/* Hero Section */}
      <div className="hero-section glass">
        <div className="hero-text">
          <div style={{ fontFamily: 'Oswald', color: 'var(--text-secondary)', letterSpacing: '0.1em', fontSize: '0.75rem', marginBottom: 16 }}>
            [ EXCLUSIVE RELEASE ]
          </div>
          <h1 className="hero-title">SCARLET<br/>ELEGANCE</h1>
          
          <div className="hero-info-grid">
            <span className="hero-label">SIZE</span>
            <span style={{ letterSpacing: '0.2em' }}>XS S M L</span>
            
            <span className="hero-label">COLOUR</span>
            <span style={{ textDecoration: 'underline', textUnderlineOffset: 4, display: 'flex', gap: 16 }}>
              <span style={{ color: 'var(--primary-color)' }}>CRIMSON</span>
              <span style={{ color: 'var(--text-secondary)' }}>BLACK</span>
            </span>
          </div>

          <div className="hero-price-section">
            <div className="add-btn-circle">
              <ArrowUpRight size={24} />
            </div>
            <div>
              <div style={{ fontFamily: 'Oswald', fontSize: '0.75rem', color: 'var(--text-secondary)', letterSpacing: '0.1em' }}>ADD TO CART</div>
              <div className="hero-price">Rs 24999</div>
            </div>
          </div>
        </div>
        <div className="hero-image-wrapper">
          <img src="/hero.png" alt="Model in flowing red dress" />
        </div>
      </div>

      {/* Catalog */}
      <div className="catalog-container">
        <div className="catalog-header">
          <div>
            <h2 className="catalog-title">NEW COLLECTION</h2>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <button className="btn btn-secondary" style={{ padding: '6px 12px' }} onClick={() => handleOpenModal()}>
              <Plus size={16} /> ADD PRODUCT
            </button>
            <div className="input-group" style={{ marginBottom: 0, flexDirection: 'row', alignItems: 'center' }}>
              <input 
                type="text" 
                placeholder="SEARCH..." 
                className="input-field" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ background: 'transparent', width: 200 }}
              />
            </div>
          </div>
        </div>

        <div className="product-grid">
          {filteredProducts.map(product => (
            <div key={product.id} className="product-card">
              <div className="product-image-container">
                <img src={`/${product.name.toLowerCase().replace(/ /g, '_')}.png`} onError={(e) => { e.target.src = '/product_dress.png' }} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                
                <div className="admin-actions">
                  <button className="admin-btn" onClick={() => handleOpenModal(product)} title="Edit">
                    <Edit2 size={14} />
                  </button>
                  <button className="admin-btn" onClick={() => handleDelete(product.id)} title="Delete" style={{ color: '#fca5a5' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              
              <div className="product-card-info">
                <h3>{product.name}</h3>
                <div className="product-card-desc">{product.description || 'PREMIUM QUALITY'}</div>
                
                <div className="color-swatches">
                  <div className="swatch">
                    <div className="swatch-dot grey"></div> GREY
                  </div>
                  <div className="swatch">
                    <div className="swatch-dot black"></div> BLACK
                  </div>
                </div>

                <div className="product-price">Rs {product.price.toFixed(2)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content glass-card" onClick={e => e.stopPropagation()}>
            <h2 style={{ marginBottom: 24 }}>{editingProduct ? 'EDIT PRODUCT' : 'ADD NEW PRODUCT'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Name</label>
                <input required type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Category</label>
                <select required className="input-field" value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})}>
                  <option value="">SELECT A CATEGORY</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Price</label>
                <input required type="number" step="0.01" min="0" className="input-field" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea className="input-field" rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>CANCEL</button>
                <button type="submit" className="btn btn-primary">{editingProduct ? 'SAVE CHANGES' : 'CREATE PRODUCT'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
