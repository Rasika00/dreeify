import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  ShoppingBag,
  Check,
  Minus,
  Layers,
} from 'lucide-react';
import api from '../api';
import { useToast } from '../components/ToastProvider';
import { useCart } from '../context/CartContext';

const COLOR_MAP = {
  red: '#dc2626',
  crimson: '#dc2626',
  white: '#ffffff',
  black: '#1a1a1a',
  blue: '#3b82f6',
  navy: '#1e3a8a',
  silver: '#cbd5e1',
  grey: '#94a3b8',
  gray: '#94a3b8',
  beige: '#e7dcc8',
  green: '#10b981',
  pink: '#ec4899',
  brown: '#78350f',
};

function getColorHex(colorName) {
  if (!colorName) return '#94a3b8';
  return COLOR_MAP[colorName.trim().toLowerCase()] || colorName.trim().toLowerCase();
}

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();

  // Admin Create/Edit Product Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category_id: '',
  });

  // Item Variant Selection Modal (Size & Color)
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productVariants, setProductVariants] = useState([]);
  const [variantsLoading, setVariantsLoading] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  const addToast = useToast();
  const { addItem, setIsDrawerOpen } = useCart();

  const fetchData = useCallback(async () => {
    try {
      const [prodRes, catRes, invRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
        api.get('/inventory'),
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
      setInventory(invRes.data);
    } catch {
      addToast('Failed to fetch catalog data', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Sync category filter from URL query (?category=...)
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam !== null) {
      setFilterCategory(categoryParam);
    }
  }, [searchParams]);

  const inventoryByProduct = useMemo(() => {
    const map = new Map();
    inventory.forEach((row) => {
      if (!map.has(row.product_id)) {
        map.set(row.product_id, []);
      }
      map.get(row.product_id).push(row);
    });
    return map;
  }, [inventory]);

  const applyInitialVariantSelection = useCallback((variants) => {
    if (!variants || variants.length === 0) {
      setSelectedColor('');
      setSelectedSize('');
      setQuantity(1);
      return;
    }
    const preferred = variants.find((v) => Number(v.stock_quantity) > 0) || variants[0];
    setSelectedColor(preferred.color);
    setSelectedSize(preferred.size);
    setQuantity(1);
  }, []);

  const handleSelectItem = useCallback(async (product) => {
    setSelectedProduct(product);
    const cached = inventoryByProduct.get(product.id) || [];
    setProductVariants(cached);
    applyInitialVariantSelection(cached);

    setVariantsLoading(true);
    try {
      const res = await api.get(`/products/${product.id}/inventory`);
      setProductVariants(res.data);
      applyInitialVariantSelection(res.data);
    } catch {
      // Keep cached inventory if request fails
    } finally {
      setVariantsLoading(false);
    }
  }, [inventoryByProduct, applyInitialVariantSelection]);

  // Open product selector automatically if ?product=<id> is in URL
  useEffect(() => {
    const productParam = searchParams.get('product');
    if (productParam && products.length > 0) {
      const match = products.find((p) => String(p.id) === String(productParam));
      if (match) {
        handleSelectItem(match);
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('product');
        setSearchParams(nextParams, { replace: true });
      }
    }
  }, [products, searchParams, handleSelectItem, setSearchParams]);

  const uniqueColors = useMemo(
    () => [...new Set(productVariants.map((v) => v.color))],
    [productVariants]
  );

  const uniqueSizes = useMemo(
    () => [...new Set(productVariants.map((v) => v.size))],
    [productVariants]
  );

  const activeVariant = useMemo(
    () =>
      productVariants.find(
        (v) => v.color === selectedColor && v.size === selectedSize
      ) || null,
    [productVariants, selectedColor, selectedSize]
  );

  const handleColorPick = (color) => {
    setSelectedColor(color);
    setQuantity(1);
    const matchesForColor = productVariants.filter((v) => v.color === color);
    const currentSizeStillValid = matchesForColor.some(
      (v) => v.size === selectedSize && Number(v.stock_quantity) > 0
    );
    if (!currentSizeStillValid) {
      const next =
        matchesForColor.find((v) => Number(v.stock_quantity) > 0) ||
        matchesForColor[0];
      if (next) setSelectedSize(next.size);
    }
  };

  const handleSizePick = (size) => {
    setSelectedSize(size);
    setQuantity(1);
    const exactExists = productVariants.some(
      (v) => v.color === selectedColor && v.size === size
    );
    if (!exactExists) {
      const matchesForSize = productVariants.filter((v) => v.size === size);
      const next =
        matchesForSize.find((v) => Number(v.stock_quantity) > 0) ||
        matchesForSize[0];
      if (next) setSelectedColor(next.color);
    }
  };

  const handleAddSelectedToBag = () => {
    if (!selectedProduct || !activeVariant) {
      addToast('Please select an available size and color', 'error');
      return;
    }
    addItem({ product: selectedProduct, variant: activeVariant, quantity });
    setSelectedProduct(null);
    setIsDrawerOpen(true);
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price,
        category_id: product.category_id,
      });
    } else {
      setEditingProduct(null);
      setFormData({ name: '', description: '', price: '', category_id: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericPrice = Number(formData.price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      addToast('Price cannot be negative', 'error');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: numericPrice,
      category_id: Number(formData.category_id),
    };

    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload);
        addToast('Product updated successfully');
      } else {
        await api.post('/products', payload);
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
      } catch {
        addToast('Failed to delete product', 'error');
      }
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory
      ? String(p.category_id) === String(filterCategory)
      : true;
    return matchesSearch && matchesCategory;
  });

  const handleCategoryFilterClick = (categoryId) => {
    setFilterCategory(categoryId);
    const nextParams = new URLSearchParams(searchParams);
    if (categoryId) {
      nextParams.set('category', categoryId);
    } else {
      nextParams.delete('category');
    }
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <div>
      <div className="hero-section glass">
        <div className="hero-text">
          <div style={{ fontFamily: 'Oswald', color: 'var(--text-secondary)', letterSpacing: '0.1em', fontSize: '0.75rem', marginBottom: 16 }}>
            [ EXCLUSIVE RELEASE ]
          </div>
          <h1 className="hero-title">SCARLET<br />ELEGANCE</h1>

          <div className="hero-info-grid" style={{ marginBottom: 0 }}>
            <span className="hero-label">SIZE</span>
            <span style={{ letterSpacing: '0.2em' }}>XS S M L</span>

            <span className="hero-label">COLOUR</span>
            <span style={{ textDecoration: 'underline', textUnderlineOffset: 4, display: 'flex', gap: 16 }}>
              <span style={{ color: 'var(--primary-color)' }}>CRIMSON</span>
              <span style={{ color: 'var(--text-secondary)' }}>BLACK</span>
              <span style={{ color: '#ffffff' }}>WHITE</span>
            </span>
          </div>
        </div>
        <div className="hero-image-wrapper">
          <img src="/hero.png" alt="Model in flowing red dress" />
        </div>
      </div>

      <div className="catalog-container">
        <div className="catalog-header" style={{ flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h2 className="catalog-title">PRODUCT CATALOG</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 4 }}>
              Click any item to select its Size, Color, and Quantity.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" style={{ padding: '8px 14px' }} onClick={() => handleOpenModal()}>
              <Plus size={16} /> ADD PRODUCT
            </button>
            <div className="input-group" style={{ marginBottom: 0, flexDirection: 'row', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="SEARCH CATALOG..."
                className="input-field"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ background: 'transparent', width: 220 }}
              />
            </div>
          </div>
        </div>

        <div className="category-pills">
          <button
            type="button"
            className={`category-pill ${filterCategory === '' ? 'active' : ''}`}
            onClick={() => handleCategoryFilterClick('')}
          >
            ALL ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              className={`category-pill ${String(filterCategory) === String(cat.id) ? 'active' : ''}`}
              onClick={() => handleCategoryFilterClick(String(cat.id))}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="glass glass-card" style={{ textAlign: 'center', padding: 48, color: 'var(--text-secondary)' }}>
            No matching items found in this catalog view.
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const variants = inventoryByProduct.get(product.id) || [];
              const colors = [...new Set(variants.map((v) => v.color))];
              const sizes = [...new Set(variants.map((v) => v.size))];
              const stockTotal = Number(product.total_stock || 0);

              return (
                <div
                  key={product.id}
                  className="product-card product-card-selectable"
                  onClick={() => handleSelectItem(product)}
                >
                  <div className="product-image-container">
                    <img
                      src={`/${product.name.toLowerCase().replace(/ /g, '_')}.png`}
                      onError={(e) => {
                        e.target.src = '/product_dress.png';
                      }}
                      alt={product.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />

                    <div className="select-item-pill">SELECT SIZE & COLOR</div>

                    <div className="admin-actions">
                      <button
                        className="admin-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenModal(product);
                        }}
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="admin-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(product.id);
                        }}
                        title="Delete"
                        style={{ color: '#fca5a5' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="product-card-info">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <h3>{product.name}</h3>
                      <span className="badge" style={{ fontSize: '0.68rem' }}>
                        {product.category_name || 'Item'}
                      </span>
                    </div>
                    <div className="product-card-desc">{product.description || 'PREMIUM QUALITY'}</div>

                    <div className="color-swatches">
                      {colors.length > 0 ? (
                        colors.map((color) => (
                          <div key={color} className="swatch">
                            <div
                              className="swatch-dot"
                              style={{ backgroundColor: getColorHex(color) }}
                            />
                            {color}
                          </div>
                        ))
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          No variants stocked yet
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                      <div className="product-price">Rs {Number(product.price).toFixed(2)}</div>
                      <div style={{ fontSize: '0.78rem', color: stockTotal > 0 ? '#6ee7b7' : '#fca5a5' }}>
                        {sizes.length > 0 ? `${sizes.join(' · ')} (${stockTotal})` : 'Out of stock'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Item Variant Selection Modal (Size & Color) */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div
            className="modal-content glass-card variant-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="admin-btn variant-close-btn"
              onClick={() => setSelectedProduct(null)}
              title="Close"
            >
              <X size={16} />
            </button>

            <div className="variant-modal-layout">
              <div className="variant-modal-image">
                <img
                  src={`/${selectedProduct.name.toLowerCase().replace(/ /g, '_')}.png`}
                  onError={(e) => {
                    e.target.src = '/product_dress.png';
                  }}
                  alt={selectedProduct.name}
                />
              </div>

              <div className="variant-modal-body">
                <span className="badge">{selectedProduct.category_name || 'APPAREL'}</span>
                <h2 style={{ fontSize: '1.8rem', marginTop: 10 }}>{selectedProduct.name}</h2>
                <div className="hero-price" style={{ fontSize: '1.5rem', margin: '8px 0 12px' }}>
                  Rs {Number(selectedProduct.price).toFixed(2)}
                </div>
                <p style={{ color: 'rgba(255,255,255,0.78)', fontSize: '0.9rem', marginBottom: 20 }}>
                  {selectedProduct.description || 'Crafted for modern wardrobe versatility.'}
                </p>

                {variantsLoading && productVariants.length === 0 ? (
                  <div style={{ color: 'var(--text-secondary)', padding: '16px 0' }}>
                    Loading available sizes & colors...
                  </div>
                ) : productVariants.length === 0 ? (
                  <div className="glass" style={{ padding: 16, borderRadius: 8 }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                      No size and color variants have been added to inventory for this item yet.
                    </div>
                    <Link to="/inventory" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                      <Layers size={15} /> ADD VARIANTS IN INVENTORY
                    </Link>
                  </div>
                ) : (
                  <>
                    <div style={{ marginBottom: 18 }}>
                      <div className="variant-label">
                        1. SELECT COLOR: <strong style={{ color: 'white' }}>{selectedColor}</strong>
                      </div>
                      <div className="variant-options-row">
                        {uniqueColors.map((color) => {
                          const hasStock = productVariants.some(
                            (v) => v.color === color && Number(v.stock_quantity) > 0
                          );
                          const isActive = selectedColor === color;
                          return (
                            <button
                              type="button"
                              key={color}
                              className={`variant-chip ${isActive ? 'selected' : ''} ${!hasStock ? 'depleted' : ''}`}
                              onClick={() => handleColorPick(color)}
                            >
                              <span
                                className="swatch-dot"
                                style={{ backgroundColor: getColorHex(color) }}
                              />
                              <span>{color}</span>
                              {isActive && <Check size={13} />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div style={{ marginBottom: 18 }}>
                      <div className="variant-label">
                        2. SELECT SIZE: <strong style={{ color: 'white' }}>{selectedSize}</strong>
                      </div>
                      <div className="variant-options-row">
                        {uniqueSizes.map((size) => {
                          const matchForColor = productVariants.find(
                            (v) => v.color === selectedColor && v.size === size
                          );
                          const stockForCombo = matchForColor
                            ? Number(matchForColor.stock_quantity)
                            : 0;
                          const existsAnywhere = productVariants.some((v) => v.size === size);
                          const isActive = selectedSize === size;
                          const isUnavailableInColor = !matchForColor || stockForCombo === 0;

                          return (
                            <button
                              type="button"
                              key={size}
                              disabled={!existsAnywhere}
                              title={
                                !matchForColor
                                  ? `Not available in ${selectedColor} (click to switch color)`
                                  : stockForCombo === 0
                                  ? 'Out of stock'
                                  : `${stockForCombo} in stock`
                              }
                              className={`variant-size-btn ${isActive ? 'selected' : ''} ${isUnavailableInColor ? 'depleted' : ''}`}
                              onClick={() => handleSizePick(size)}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="variant-stock-bar">
                      {activeVariant ? (
                        Number(activeVariant.stock_quantity) > 0 ? (
                          <span style={{ color: '#6ee7b7' }}>
                            In Stock: {activeVariant.stock_quantity} unit(s) available ({activeVariant.size} / {activeVariant.color})
                          </span>
                        ) : (
                          <span style={{ color: '#fca5a5' }}>
                            Out of stock for {activeVariant.size} / {activeVariant.color}
                          </span>
                        )
                      ) : (
                        <span style={{ color: '#fde68a' }}>
                          This combination is not available. Choose another size or color.
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 18 }}>
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((q) =>
                              Math.min(
                                Number(activeVariant?.stock_quantity || 1),
                                q + 1
                              )
                            )
                          }
                          disabled={
                            !activeVariant ||
                            quantity >= Number(activeVariant.stock_quantity || 0)
                          }
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ flex: 1, padding: '12px 18px' }}
                        disabled={
                          !activeVariant || Number(activeVariant.stock_quantity) <= 0
                        }
                        onClick={handleAddSelectedToBag}
                      >
                        <ShoppingBag size={16} /> ADD TO BAG
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 24 }}>{editingProduct ? 'EDIT PRODUCT' : 'ADD NEW PRODUCT'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Name</label>
                <input
                  required
                  maxLength={120}
                  type="text"
                  className="input-field"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label>Category</label>
                <select
                  required
                  className="input-field"
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                >
                  <option value="">SELECT A CATEGORY</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Price</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  className="input-field"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea
                  className="input-field"
                  rows="3"
                  maxLength={1000}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  CANCEL
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'SAVE CHANGES' : 'CREATE PRODUCT'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
