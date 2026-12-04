import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import api from '../api';
import { useToast } from '../components/ToastProvider';

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const addToast = useToast();
  
  const [formData, setFormData] = useState({
    product_id: '',
    size: '',
    color: '',
    stock_quantity: ''
  });

  const fetchData = useCallback(async () => {
    try {
      const [invRes, prodRes] = await Promise.all([
        api.get('/inventory'),
        api.get('/products')
      ]);
      setInventory(invRes.data);
      setProducts(prodRes.data);
    } catch {
      addToast('Failed to fetch inventory data', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        product_id: item.product_id,
        size: item.size,
        color: item.color,
        stock_quantity: item.stock_quantity
      });
    } else {
      setEditingItem(null);
      setFormData({ product_id: '', size: '', color: '', stock_quantity: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(formData.stock_quantity);
    if (!Number.isInteger(qty) || qty < 0) {
      addToast('Stock quantity must be a non-negative whole number', 'error');
      return;
    }
    
    try {
      if (editingItem) {
        await api.put(`/inventory/${editingItem.id}`, { stock_quantity: qty });
        addToast('Stock updated successfully');
      } else {
        await api.post('/inventory', {
          product_id: Number(formData.product_id),
          size: formData.size.trim(),
          color: formData.color.trim(),
          stock_quantity: qty,
        });
        addToast('Inventory record created successfully');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      addToast(err.response?.data?.error || 'An error occurred', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this inventory record?')) {
      try {
        await api.delete(`/inventory/${id}`);
        addToast('Inventory record deleted');
        fetchData();
      } catch {
        addToast('Failed to delete record', 'error');
      }
    }
  };

  return (
    <div className="catalog-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2>Inventory Management</h2>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add Stock Record
        </button>
      </div>

      <div className="glass" style={{ borderRadius: 12, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Category</th>
              <th>Size</th>
              <th>Color</th>
              <th>Stock</th>
              <th style={{ width: 140 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map(item => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td style={{ fontWeight: 500 }}>{item.product_name}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{item.category_name}</td>
                <td><span className="badge" style={{ margin: 0 }}>{item.size}</span></td>
                <td>{item.color}</td>
                <td>
                  <span style={{ 
                    color: item.stock_quantity > 0 ? 'var(--success-color)' : 'var(--danger-color)',
                    fontWeight: 600
                  }}>
                    {item.stock_quantity}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary" style={{ padding: '6px 12px' }} onClick={() => handleOpenModal(item)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="btn btn-danger" style={{ padding: '6px 12px' }} onClick={() => handleDelete(item.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {inventory.length === 0 && (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>
            No inventory records found.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content glass-card" onClick={e => e.stopPropagation()}>
            <h2 style={{ marginBottom: 24 }}>{editingItem ? 'Update Stock' : 'Add Inventory Record'}</h2>
            <form onSubmit={handleSubmit}>
              {!editingItem && (
                <>
                  <div className="input-group">
                    <label>Product</label>
                    <select required className="input-field" value={formData.product_id} onChange={e => setFormData({...formData, product_id: e.target.value})}>
                      <option value="">Select a product</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Size</label>
                    <input required type="text" className="input-field" placeholder="e.g. S, M, L, 32" value={formData.size} onChange={e => setFormData({...formData, size: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Color</label>
                    <input required type="text" className="input-field" placeholder="e.g. Red, Blue, Black" value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} />
                  </div>
                </>
              )}
              {editingItem && (
                <div style={{ marginBottom: 16, color: 'var(--text-secondary)' }}>
                  Updating stock for <strong>{editingItem.product_name}</strong> - {editingItem.size} / {editingItem.color}
                </div>
              )}
              <div className="input-group">
                <label>Stock Quantity</label>
                <input required type="number" min="0" className="input-field" value={formData.stock_quantity} onChange={e => setFormData({...formData, stock_quantity: e.target.value})} />
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingItem ? 'Update Stock' : 'Add Record'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
