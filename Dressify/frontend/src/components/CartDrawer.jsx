import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowLeft, ArrowRight, MapPin, CreditCard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from './ToastProvider';

const EMPTY_ADDRESS = {
  firstName: '',
  lastName: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  region: '',
  postalCode: '',
  country: '',
  email: '',
  phone: '',
};

export default function CartDrawer() {
  const { items, isDrawerOpen, setIsDrawerOpen, updateQuantity, removeItem, clearCart, totalAmount } = useCart();
  const addToast = useToast();
  const [checkoutStep, setCheckoutStep] = useState('bag');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [shippingAddress, setShippingAddress] = useState({ ...EMPTY_ADDRESS });

  if (!isDrawerOpen) return null;

  const closeDrawer = () => {
    setCheckoutStep('bag');
    setPaymentMethod('card');
    setShippingAddress({ ...EMPTY_ADDRESS });
    setIsDrawerOpen(false);
  };

  const handleAddressChange = (event) => {
    const { name, value } = event.target;
    setShippingAddress((address) => ({ ...address, [name]: value }));
  };

  const handleShippingSubmit = (event) => {
    event.preventDefault();
    setCheckoutStep('payment');
  };

  const handleCheckout = (event) => {
    event.preventDefault();
    const methodLabel = paymentMethod === 'card' ? 'Card' : 'Cash on delivery';
    addToast(`Demo checkout complete via ${methodLabel}. No payment was processed.`);
    clearCart();
    setCheckoutStep('bag');
    setPaymentMethod('card');
    setShippingAddress({ ...EMPTY_ADDRESS });
    setIsDrawerOpen(false);
  };

  const renderTotal = (label) => (
    <div className="checkout-total">
      <span>{label}</span>
      <strong>Rs {totalAmount.toFixed(2)}</strong>
    </div>
  );

  const drawerTitle = checkoutStep === 'shipping'
    ? 'SHIPPING DETAILS'
    : checkoutStep === 'payment'
      ? 'PAYMENT DETAILS'
      : `YOUR BAG (${items.length})`;

  return (
    <div className="modal-overlay" style={{ justifyContent: 'flex-end' }} onClick={closeDrawer}>
      <div
        className="glass bag-drawer"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="bag-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {checkoutStep === 'shipping' ? (
              <MapPin size={20} style={{ color: 'var(--primary-color)' }} />
            ) : checkoutStep === 'payment' ? (
              <CreditCard size={20} style={{ color: 'var(--primary-color)' }} />
            ) : (
              <ShoppingBag size={20} style={{ color: 'var(--primary-color)' }} />
            )}
            <h2 style={{ fontSize: '1.3rem' }}>{drawerTitle}</h2>
          </div>
          <button type="button" className="admin-btn" onClick={closeDrawer} title="Close checkout">
            <X size={16} />
          </button>
        </div>

        {checkoutStep === 'bag' && (
          <>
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
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '4px 8px' }}
                        onClick={() => removeItem(item.key)}
                        title="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                      <div className="qty-stepper">
                        <button type="button" onClick={() => updateQuantity(item.key, -1)} aria-label={`Decrease ${item.name} quantity`}>
                          <Minus size={12} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, 1)}
                          disabled={item.quantity >= (item.maxStock || 99)}
                          aria-label={`Increase ${item.name} quantity`}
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
                {renderTotal('SUBTOTAL')}
                <p className="checkout-subtotal-note">Taxes and shipping calculated at checkout.</p>
                <button
                  type="button"
                  className="btn btn-primary checkout-primary-button"
                  onClick={() => setCheckoutStep('shipping')}
                >
                  PROCEED TO CHECKOUT <ArrowRight size={16} />
                </button>
                <button type="button" className="btn btn-secondary checkout-clear-button" onClick={clearCart}>
                  CLEAR BAG
                </button>
              </div>
            )}
          </>
        )}

        {checkoutStep === 'shipping' && (
          <form className="checkout-step-form" onSubmit={handleShippingSubmit}>
            <div className="bag-drawer-body">
              <div className="checkout-progress">
                <span className="checkout-progress-active">1&nbsp; SHIPPING</span>
                <span>2&nbsp; PAYMENT</span>
              </div>
              <h3 className="checkout-section-title">DELIVERY ADDRESS</h3>
              <div className="checkout-fields-grid">
                <label className="checkout-field">
                  FIRST NAME *
                  <input autoComplete="given-name" name="firstName" required value={shippingAddress.firstName} onChange={handleAddressChange} placeholder="e.g. Jane" />
                </label>
                <label className="checkout-field">
                  LAST NAME *
                  <input autoComplete="family-name" name="lastName" required value={shippingAddress.lastName} onChange={handleAddressChange} placeholder="e.g. Doe" />
                </label>
                <label className="checkout-field checkout-field-full">
                  EMAIL *
                  <input autoComplete="email" type="email" name="email" required value={shippingAddress.email} onChange={handleAddressChange} placeholder="e.g. jane@example.com" />
                </label>
                <label className="checkout-field checkout-field-full">
                  PHONE *
                  <input autoComplete="tel" type="tel" name="phone" required value={shippingAddress.phone} onChange={handleAddressChange} placeholder="e.g. +91 98765 43210" />
                </label>
                <label className="checkout-field checkout-field-full">
                  ADDRESS LINE 1 *
                  <input autoComplete="address-line1" name="addressLine1" required value={shippingAddress.addressLine1} onChange={handleAddressChange} placeholder="e.g. 123 Fashion Blvd" />
                </label>
                <label className="checkout-field checkout-field-full">
                  ADDRESS LINE 2 (OPTIONAL)
                  <input autoComplete="address-line2" name="addressLine2" value={shippingAddress.addressLine2} onChange={handleAddressChange} placeholder="e.g. Suite 4, Apt 12B" />
                </label>
                <label className="checkout-field">
                  CITY *
                  <input autoComplete="address-level2" name="city" required value={shippingAddress.city} onChange={handleAddressChange} placeholder="e.g. Mumbai" />
                </label>
                <label className="checkout-field">
                  STATE / REGION *
                  <input autoComplete="address-level1" name="region" required value={shippingAddress.region} onChange={handleAddressChange} placeholder="e.g. Maharashtra" />
                </label>
                <label className="checkout-field">
                  POSTAL CODE *
                  <input autoComplete="postal-code" name="postalCode" required value={shippingAddress.postalCode} onChange={handleAddressChange} placeholder="e.g. 400001" />
                </label>
                <label className="checkout-field">
                  COUNTRY *
                  <input autoComplete="country-name" name="country" required value={shippingAddress.country} onChange={handleAddressChange} placeholder="e.g. India" />
                </label>
              </div>
            </div>
            <div className="bag-drawer-footer checkout-step-footer">
              {renderTotal('TOTAL')}
              <div className="checkout-button-row">
                <button type="button" className="btn btn-secondary" onClick={() => setCheckoutStep('bag')}>
                  <ArrowLeft size={16} /> BACK TO BAG
                </button>
                <button type="submit" className="btn btn-primary">
                  CONTINUE TO PAYMENT <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </form>
        )}

        {checkoutStep === 'payment' && (
          <form className="checkout-step-form" onSubmit={handleCheckout}>
            <div className="bag-drawer-body">
              <div className="checkout-progress">
                <span className="checkout-progress-complete">1&nbsp; SHIPPING</span>
                <span className="checkout-progress-active">2&nbsp; PAYMENT</span>
              </div>
              <div className="checkout-address-summary">
                <strong>DELIVERING TO</strong>
                <span>{shippingAddress.firstName} {shippingAddress.lastName} · {shippingAddress.addressLine1}, {shippingAddress.city}</span>
                <button type="button" onClick={() => setCheckoutStep('shipping')}>EDIT ADDRESS</button>
              </div>
              <fieldset className="payment-method-group">
                <legend>PAYMENT METHOD</legend>
                <label className="payment-method-option">
                  <input
                    type="radio"
                    name="payment-method"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                  />
                  <CreditCard size={16} />
                  <span>Credit or debit card</span>
                </label>
                <label className="payment-method-option">
                  <input
                    type="radio"
                    name="payment-method"
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={() => setPaymentMethod('cash')}
                  />
                  <span>Cash on delivery</span>
                </label>
              </fieldset>

              {paymentMethod === 'card' && (
                <>
                  <h3 className="checkout-section-title">CARD DETAILS</h3>
                  <div className="checkout-fields-grid">
                    <label className="checkout-field checkout-field-full">
                      NAME ON CARD *
                      <input autoComplete="cc-name" name="cardholder" required placeholder="e.g. Jane Doe" />
                    </label>
                    <label className="checkout-field checkout-field-full">
                      CARD NUMBER *
                      <input autoComplete="cc-number" inputMode="numeric" name="cardNumber" required placeholder="1234 5678 9012 3456" />
                    </label>
                    <label className="checkout-field">
                      EXPIRY DATE *
                      <input autoComplete="cc-exp" name="cardExpiry" required placeholder="MM / YY" />
                    </label>
                    <label className="checkout-field">
                      SECURITY CODE *
                      <input autoComplete="cc-csc" inputMode="numeric" name="cardSecurityCode" required placeholder="CVV" />
                    </label>
                  </div>
                </>
              )}
              <p className="payment-method-note">
                Demo checkout only. Card details are not submitted, stored, or charged.
              </p>
            </div>
            <div className="bag-drawer-footer checkout-step-footer">
              {renderTotal('TOTAL')}
              <div className="checkout-button-row">
                <button type="button" className="btn btn-secondary" onClick={() => setCheckoutStep('shipping')}>
                  <ArrowLeft size={16} /> BACK
                </button>
                <button type="submit" className="btn btn-primary">
                  COMPLETE DEMO CHECKOUT <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
