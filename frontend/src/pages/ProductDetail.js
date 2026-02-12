import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productService } from '../services/ProductService';
import { useAuth } from '../context/AuthContext';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    productService.getProductById(id)
      .then(setProduct)
      .catch(() => setError('Product not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setDeleteLoading(true);
    try {
      await productService.deleteProduct(id);
      navigate('/products');
    } catch {
      setError('Failed to delete product.');
      setDeleteLoading(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner"></div><span>Loading product...</span></div>;
  if (error) return <div className="container" style={{ padding: '4rem 2rem' }}><div className="alert alert-error">{error}</div><Link to="/products" className="btn btn-secondary" style={{ marginTop: '1rem' }}>← Back to Products</Link></div>;

  return (
    <div className="detail-page">
      <div className="container">
        <div className="breadcrumb">
          <Link to="/products">Products</Link>
          <span>›</span>
          <span>{product.category}</span>
          <span>›</span>
          <span className="current">{product.name}</span>
        </div>

        <div className="detail-grid fade-in">
          {/* Image Section */}
          <div className="detail-image-wrap">
            <img
              src={product.imageUrl || `https://picsum.photos/seed/${product.id}/600/500`}
              alt={product.name}
              onError={(e) => { e.target.src = `https://picsum.photos/seed/${product.id + 10}/600/500`; }}
            />
            {!product.active && <div className="detail-inactive-badge">Inactive</div>}
          </div>

          {/* Info Section */}
          <div className="detail-info">
            <div className="detail-tags">
              <span className="badge badge-user">{product.category}</span>
              {product.brand && <span className="detail-brand">{product.brand}</span>}
            </div>

            <h1 className="detail-title">{product.name}</h1>

            <div className="detail-price">${Number(product.price).toFixed(2)}</div>

            <p className="detail-description">{product.description || 'No description available.'}</p>

            <div className="detail-meta">
              <div className="meta-item">
                <span className="meta-label">Stock</span>
                <span className={`meta-value ${product.stockQuantity > 0 ? 'text-success' : 'text-danger'}`}>
                  {product.stockQuantity > 0 ? `${product.stockQuantity} units available` : 'Out of stock'}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Product ID</span>
                <span className="meta-value">#{product.id}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Added</span>
                <span className="meta-value">
                  {product.createdAt ? new Date(product.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                </span>
              </div>
            </div>

            <div className="detail-actions">
              <button
                className={`btn btn-full ${product.stockQuantity > 0 ? 'btn-primary' : 'btn-secondary'}`}
                disabled={product.stockQuantity === 0}
              >
                {product.stockQuantity > 0 ? '🛒 Add to Cart' : '❌ Out of Stock'}
              </button>

              {isAdmin && (
                <div className="admin-actions">
                  <Link to={`/admin?edit=${product.id}`} className="btn btn-secondary">✏️ Edit Product</Link>
                  <button className="btn btn-danger" onClick={handleDelete} disabled={deleteLoading}>
                    {deleteLoading ? 'Deleting...' : '🗑️ Delete'}
                  </button>
                </div>
              )}
            </div>

            <Link to="/products" className="back-link">← Back to Products</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
