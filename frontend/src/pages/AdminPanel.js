import React, { useState, useEffect, useCallback } from 'react';
import { productService } from '../services/ProductService';
import { userService } from '../services/userService';
import './AdminPanel.css';

const EMPTY_FORM = { name: '', description: '', price: '', category: '', brand: '', stockQuantity: '', imageUrl: '', active: true };

const AdminPanel = () => {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formLoading, setFormLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      console.log('Fetching products with search:', { searchTerm, currentPage });
      const data = await productService.searchProducts(searchTerm ? { name: searchTerm } : {}, currentPage, 10, 'createdAt', 'DESC');
      console.log('Products response:', data);
      setProducts(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (err) { 
      console.error('Product fetch error:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to load products.'); 
    }
    finally { setLoading(false); }
  }, [searchTerm, currentPage]);

  useEffect(() => { if (tab === 'products') fetchProducts(); else { setLoading(true); fetchUsers(); } }, [tab, currentPage, fetchProducts]);

  const fetchUsers = async () => {
    setLoading(true);
    try { setUsers(await userService.getAllUsers()); }
    catch { setError('Failed to load users.'); }
    finally { setLoading(false); }
  };

  const openCreate = () => { setEditingProduct(null); setFormData(EMPTY_FORM); setShowForm(true); };

  const openEdit = (product) => {
    setEditingProduct(product);
    setFormData({ name: product.name, description: product.description || '', price: product.price, category: product.category, brand: product.brand || '', stockQuantity: product.stockQuantity, imageUrl: product.imageUrl || '', active: product.active });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true); setError(''); setSuccess('');
    try {
      const payload = { ...formData, price: parseFloat(formData.price), stockQuantity: parseInt(formData.stockQuantity) };
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, payload);
        setSuccess('Product updated successfully!');
      } else {
        await productService.createProduct(payload);
        setSuccess('Product created successfully!');
      }
      setShowForm(false); setFormData(EMPTY_FORM); setEditingProduct(null);
      fetchProducts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    } finally { setFormLoading(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This action cannot be undone.`)) return;
    try {
      await productService.deleteProduct(id);
      setSuccess(`"${name}" deleted.`);
      fetchProducts();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Failed to delete.'); }
  };

  const stats = {
    totalProducts: products.length,
    totalUsers: users.length,
    admins: users.filter(u => u.role === 'ADMIN').length,
    inStock: products.filter(p => p.stockQuantity > 0).length
  };

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1 className="admin-title">Admin Panel</h1>
            <p className="admin-sub">Manage your store</p>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {[
            { label: 'Total Products', value: products.length, icon: '📦', color: 'accent' },
            { label: 'Total Users', value: users.length, icon: '👥', color: 'success' },
            { label: 'Admins', value: stats.admins, icon: '🛡️', color: 'warning' },
            { label: 'In Stock', value: stats.inStock, icon: '✅', color: 'accent3' },
          ].map(s => (
            <div key={s.label} className={`stat-card stat-${s.color}`}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-info">
                <p className="stat-label">{s.label}</p>
                <p className="stat-value">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Debug info */}
        {tab === 'products' && (
          <div style={{ padding: '0.5rem 1rem', background: 'rgba(108,99,255,0.05)', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text2)' }}>
            Status: {loading ? '⏳ Loading...' : `✓ ${products.length} product(s)`} | Page: {currentPage + 1}/{totalPages || 1}
          </div>
        )}

        {/* Product Form */}
        {showForm && (
          <div className="form-card fade-in">
            <div className="form-card-header">
              <h2>{editingProduct ? '✏️ Edit Product' : '➕ Add New Product'}</h2>
              <button className="close-btn" onClick={() => { setShowForm(false); setEditingProduct(null); }}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="product-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input className="input" name="name" value={formData.name} onChange={handleFormChange} required placeholder="e.g. iPhone 15 Pro" />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <input className="input" name="category" value={formData.category} onChange={handleFormChange} required placeholder="e.g. ELECTRONICS" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price ($) *</label>
                  <input className="input" type="number" name="price" value={formData.price} onChange={handleFormChange} required min="0.01" step="0.01" placeholder="0.00" />
                </div>
                <div className="form-group">
                  <label>Stock Quantity *</label>
                  <input className="input" type="number" name="stockQuantity" value={formData.stockQuantity} onChange={handleFormChange} required min="0" placeholder="0" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Brand</label>
                  <input className="input" name="brand" value={formData.brand} onChange={handleFormChange} placeholder="e.g. Apple" />
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input className="input" name="imageUrl" value={formData.imageUrl} onChange={handleFormChange} placeholder="https://..." />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="input textarea" name="description" value={formData.description} onChange={handleFormChange} placeholder="Product description..." rows={3} />
              </div>
              <div className="form-check">
                <input type="checkbox" id="active" name="active" checked={formData.active} onChange={handleFormChange} />
                <label htmlFor="active">Active (visible to customers)</label>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowForm(false); setEditingProduct(null); }}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                  {formLoading ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tabs */}
        <div className="admin-tabs">
          <button className={`tab-btn ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
            📦 Products
          </button>
          <button className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => { setTab('users'); fetchUsers(); }}>
            👥 Users
          </button>
        </div>

        {/* Products Tab */}
        {tab === 'products' && (
          <div className="admin-section">
            <div className="section-toolbar">
              <input className="input search-sm" type="text" placeholder="Search products..."
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchProducts()} />
              <button className="btn btn-secondary btn-sm" onClick={fetchProducts}>Search</button>
              <button className="btn btn-primary" onClick={openCreate}>+ Add Product</button>
            </div>

            {loading ? (
              <div className="page-loader"><div className="spinner"></div></div>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id}>
                        <td className="id-cell">#{p.id}</td>
                        <td>
                          <div className="product-cell">
                            <img src={p.imageUrl || `https://picsum.photos/seed/${p.id}/50/50`} alt={p.name}
                              className="table-img" onError={(e) => { e.target.src = `https://picsum.photos/seed/${p.id + 5}/50/50`; }} />
                            <div>
                              <p className="product-name-cell">{p.name}</p>
                              {p.brand && <p className="product-brand-cell">{p.brand}</p>}
                            </div>
                          </div>
                        </td>
                        <td><span className="badge badge-user">{p.category}</span></td>
                        <td className="price-cell">${Number(p.price).toFixed(2)}</td>
                        <td>
                          <span className={p.stockQuantity > 0 ? 'text-success' : 'text-danger'}>
                            {p.stockQuantity}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${p.active ? 'badge-active' : 'badge-inactive'}`}>
                            {p.active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="action-cell">
                            <button className="btn btn-secondary btn-xs" onClick={() => openEdit(p)}>Edit</button>
                            <button className="btn btn-danger btn-xs" onClick={() => handleDelete(p.id, p.name)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {products.length === 0 && (
                  <div className="empty-state" style={{ padding: '3rem' }}>
                    <div className="empty-icon">📦</div>
                    <h3>No products yet</h3>
                    <button className="btn btn-primary" onClick={openCreate}>Add First Product</button>
                  </div>
                )}
              </div>
            )}

            {totalPages > 1 && (
              <div className="pagination">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} className={`btn btn-sm ${currentPage === i ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setCurrentPage(i)}>{i + 1}</button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="admin-section">
            {loading ? (
              <div className="page-loader"><div className="spinner"></div></div>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th></tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td className="id-cell">#{u.id}</td>
                        <td>
                          <div className="user-cell">
                            <div className="user-avatar-sm">{u.fullName?.charAt(0).toUpperCase()}</div>
                            <span>{u.fullName}</span>
                          </div>
                        </td>
                        <td className="email-cell">{u.email}</td>
                        <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>{u.role}</span></td>
                        <td><span className="badge badge-active">Active</span></td>
                        <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
