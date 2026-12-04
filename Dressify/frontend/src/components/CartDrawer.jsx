import React from 'react';
import { X, Trash2, ShoppingBag, Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from './ToastProvider';

export default function CartDrawer() {
  const { items, isDrawerOpen, setIsDrawerOpen, updateQuantity, removeItem, clearCart, totalAmount } = useCart();
  const addToast = useToast();

  if (!isDrawerOpen) return null;

  const handleCheckout = () => {
    addToast(`Order summary confirmed for ${items.length} item line(s) — Rs ${totalAmount.toFixed(2)}`);
    clearCart();
    setIsDrawerOpen(false);
  };

  return (
    <div className="modal-overlay" style={{ justifyContent: 'flex-end' }} onClick={() => setIsDrawerOpen(false)}>
      <div
        className="glass bag-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bag-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={20} style={{ color: 'var(--primary-color)' }} />
            <h2 style={{ fontSize: '1.3rem' }}>SELECTED BAG</h2>
          </div>
          <button className="admin-btn" onClick={() => setIsDrawerOpen(false)} title="Close bag">
            <X size={16} />
          </button>
        </div>

        <div className="bag-drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-secondary)' }}>
              <ShoppingBag size={40} style={{ opacity: 0.4, marginBottom: 12 }} />
              <p>Your bag is empty.</p>
              <p style={{ fontSize: '0.85rem', marginTop: 8, opacity: 0.8 }}>
                Select an item from the Catalog to pick a size and color.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="bag-item-card">
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Oswald', fontSize: '1rem', letterSpacing: '0.05em' }}>
                    {item.name}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                    <span className="badge">SIZE: {item.size}</span>
                    <span className="badge">COLOR: {item.color}</span>
                  </div>
                  <div style={{ marginTop: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Rs {(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                  <button
                    className="btn btn-danger"
                    style={{ padding: '4px 8px' }}
                    onClick={() => removeItem(item.key)}
                    title="Remove item"
                  >
                    <Trash2 size={14} />
                  </button>
                  <div className="qty-stepper">
                    <button type="button" onClick={() => updateQuantity(item.key, -1)}>
                      <Minus size={12} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, 1)}
                      disabled={item.quantity >= (item.maxStock || 99)}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="bag-drawer-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontFamily: 'Oswald', color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>
                TOTAL VALUE
              </span>
              <span style={{ fontFamily: 'Oswald', fontSize: '1.4rem' }}>
                Rs {totalAmount.toFixed(2)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={clearCart}>
                CLEAR
              </button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleCheckout}>
                CONFIRM SELECTION
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
