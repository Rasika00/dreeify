import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  Layers,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Tags,
  Boxes,
  RefreshCw,
} from 'lucide-react';
import api from '../api';
import { useToast } from '../components/ToastProvider';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const addToast = useToast();
  const navigate = useNavigate();

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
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
      addToast('Failed to load dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const stats = useMemo(() => {
    const priceByProductId = new Map(
      products.map((p) => [p.id, Number(p.price || 0)])
    );

    const totalStockUnits = inventory.reduce(
      (sum, item) => sum + Number(item.stock_quantity || 0),
      0
    );

    const totalInventoryValue = inventory.reduce((sum, item) => {
      const unitPrice = priceByProductId.get(item.product_id) || 0;
      return sum + unitPrice * Number(item.stock_quantity || 0);
    }, 0);

    const lowStockItems = inventory
      .filter((item) => Number(item.stock_quantity) <= 10)
      .sort((a, b) => Number(a.stock_quantity) - Number(b.stock_quantity));

    const outOfStockCount = inventory.filter(
      (item) => Number(item.stock_quantity) === 0
    ).length;

    const categoryBreakdown = categories.map((cat) => {
      const catProducts = products.filter((p) => p.category_id === cat.id);
      const catStock = catProducts.reduce(
        (sum, p) => sum + Number(p.total_stock || 0),
        0
      );
      const share = totalStockUnits > 0 ? Math.round((catStock / totalStockUnits) * 100) : 0;
      return {
        ...cat,
        productCount: catProducts.length,
        stockUnits: catStock,
        share,
      };
    });

    return {
      totalProducts: products.length,
      totalCategories: categories.length,
      totalVariants: inventory.length,
      totalStockUnits,
      totalInventoryValue,
      lowStockItems,
      outOfStockCount,
      categoryBreakdown,
    };
  }, [products, categories, inventory]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header glass">
        <div>
          <div style={{ fontFamily: 'Oswald', color: 'var(--text-secondary)', letterSpacing: '0.12em', fontSize: '0.75rem', marginBottom: 6 }}>
            [ OPERATIONS & INVENTORY OVERVIEW ]
          </div>
          <h1 style={{ fontSize: '2.4rem', lineHeight: 1.1 }}>DRESSIFY DASHBOARD</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.92rem', marginTop: 8 }}>
            Real-time catalog metrics, stock health, and category distribution.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={fetchDashboardData} disabled={loading}>
            <RefreshCw size={15} /> REFRESH
          </button>
          <Link to="/inventory" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
            <Boxes size={15} /> INVENTORY
          </Link>
          <Link to="/catalog" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            OPEN CATALOG <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="glass kpi-card">
          <div className="kpi-icon">
            <Package size={22} />
          </div>
          <div>
            <div className="kpi-label">TOTAL PRODUCTS</div>
            <div className="kpi-value">{stats.totalProducts}</div>
            <div className="kpi-sub">Across {stats.totalCategories} categories</div>
          </div>
        </div>

        <div className="glass kpi-card">
          <div className="kpi-icon">
            <Layers size={22} />
          </div>
          <div>
            <div className="kpi-label">TOTAL STOCK UNITS</div>
            <div className="kpi-value">{stats.totalStockUnits}</div>
            <div className="kpi-sub">{stats.totalVariants} size/color variants</div>
          </div>
        </div>

        <div className="glass kpi-card">
          <div className="kpi-icon">
            <TrendingUp size={22} />
          </div>
          <div>
            <div className="kpi-label">INVENTORY VALUE</div>
            <div className="kpi-value">Rs {stats.totalInventoryValue.toLocaleString()}</div>
            <div className="kpi-sub">Retail stock valuation</div>
          </div>
        </div>

        <div className="glass kpi-card">
          <div className="kpi-icon" style={{ color: stats.lowStockItems.length > 0 ? '#fbbf24' : 'var(--success-color)' }}>
            <AlertTriangle size={22} />
          </div>
          <div>
            <div className="kpi-label">STOCK ALERTS</div>
            <div className="kpi-value">{stats.lowStockItems.length}</div>
            <div className="kpi-sub">{stats.outOfStockCount} out of stock</div>
          </div>
        </div>
      </div>

      <div className="dashboard-panels">
        <div className="glass glass-card">
          <div className="panel-header">
            <div>
              <h2 style={{ fontSize: '1.3rem' }}>CATEGORY BREAKDOWN</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                Click any category to filter it in the Catalog
              </p>
            </div>
            <Link to="/categories" className="btn btn-secondary" style={{ padding: '6px 12px', textDecoration: 'none' }}>
              <Tags size={14} /> MANAGE
            </Link>
          </div>

          {stats.categoryBreakdown.length === 0 ? (
            <div style={{ padding: '24px 0', color: 'var(--text-secondary)' }}>No categories configured yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {stats.categoryBreakdown.map((cat) => (
                <div
                  key={cat.id}
                  className="category-bar-row"
                  onClick={() => navigate(`/catalog?category=${cat.id}`)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontFamily: 'Oswald', letterSpacing: '0.06em' }}>{cat.name}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {cat.productCount} products · {cat.stockUnits} units ({cat.share}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${cat.share}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass glass-card">
          <div className="panel-header">
            <div>
              <h2 style={{ fontSize: '1.3rem' }}>LOW STOCK ALERTS</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                Variants with 10 or fewer units remaining
              </p>
            </div>
            <Link to="/inventory" className="btn btn-secondary" style={{ padding: '6px 12px', textDecoration: 'none' }}>
              RESTOCK
            </Link>
          </div>

          {stats.lowStockItems.length === 0 ? (
            <div style={{ padding: '24px 0', color: 'var(--success-color)' }}>
              All variants are well stocked.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 300, overflowY: 'auto' }}>
              {stats.lowStockItems.map((item) => {
                const isOut = Number(item.stock_quantity) === 0;
                return (
                  <div key={item.id} className="alert-row">
                    <div>
                      <div style={{ fontWeight: 500 }}>{item.product_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                        Size: {item.size} · Color: {item.color}
                      </div>
                    </div>
                    <span
                      className="badge"
                      style={{
                        borderColor: isOut ? 'var(--danger-color)' : '#f59e0b',
                        color: isOut ? '#fca5a5' : '#fde68a',
                        background: isOut ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.15)',
                      }}
                    >
                      {isOut ? 'OUT OF STOCK' : `${item.stock_quantity} LEFT`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="glass glass-card" style={{ marginTop: 24 }}>
        <div className="panel-header">
          <div>
            <h2 style={{ fontSize: '1.3rem' }}>CATALOG SNAPSHOT</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              Select any product to inspect or choose Size & Color in Catalog
            </p>
          </div>
          <Link to="/catalog" className="btn btn-primary" style={{ padding: '8px 14px', textDecoration: 'none' }}>
            VIEW FULL CATALOG <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Total Stock</th>
                <th>Status</th>
                <th style={{ width: 150 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const stock = Number(product.total_stock || 0);
                return (
                  <tr key={product.id}>
                    <td style={{ fontWeight: 500 }}>{product.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{product.category_name || 'Uncategorized'}</td>
                    <td>Rs {Number(product.price).toFixed(2)}</td>
                    <td>{stock}</td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          color: stock > 10 ? '#6ee7b7' : stock > 0 ? '#fde68a' : '#fca5a5',
                          borderColor: stock > 10 ? 'rgba(16,185,129,0.5)' : stock > 0 ? 'rgba(245,158,11,0.5)' : 'rgba(239,68,68,0.5)',
                        }}
                      >
                        {stock > 10 ? 'IN STOCK' : stock > 0 ? 'LOW STOCK' : 'OUT OF STOCK'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                        onClick={() => navigate(`/catalog?product=${product.id}`)}
                      >
                        SELECT ITEM
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {products.length === 0 && (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>
              No products found in catalog.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
