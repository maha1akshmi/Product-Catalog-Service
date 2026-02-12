import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/ProductService';
import './ProductList.css';

const ProductCard = ({ product }) => (
  <Link to={`/products/${product.id}`} className="product-card">
    <div className="product-img-wrap">
      <img
        src={product.imageUrl || `https://picsum.photos/seed/${product.id}/400/300`}
        alt={product.name}
        onError={(e) => { e.target.src = `https://picsum.photos/seed/${product.id + 10}/400/300`; }}
      />
      {product.stockQuantity === 0 && <div className="oos-badge">Out of Stock</div>}
      <div className="category-tag">{product.category}</div>
    </div>
    <div className="product-body">
      {product.brand && <p className="product-brand">{product.brand}</p>}
      <h3 className="product-title">{product.name}</h3>
      <p className="product-desc">{product.description?.substring(0, 80)}{product.description?.length > 80 ? '...' : ''}</p>
      <div className="product-footer">
        <span className="product-price">${Number(product.price).toFixed(2)}</span>
        <span className={`stock-info ${product.stockQuantity > 0 ? 'in-stock' : 'no-stock'}`}>
          {product.stockQuantity > 0 ? `${product.stockQuantity} left` : 'Sold out'}
        </span>
      </div>
    </div>
  </Link>
);

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({ category: '', brand: '', minPrice: '', maxPrice: '' });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('DESC');
  const [pageSize, setPageSize] = useState(12);
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Fetch categories once
  useEffect(() => {
    productService.getCategories().then(setCategories).catch(console.error);
  }, []);

  // Fetch products when any filter changes
  useEffect(() => {
    fetchProducts();
  }, [currentPage, debouncedSearch, filters, sortBy, sortDir, pageSize]);

const fetchProducts = async () => {
  setLoading(true);
  setError('');

  try {
    const cleanFilters = {};
    if (debouncedSearch) cleanFilters.name = debouncedSearch;
    if (filters.category) cleanFilters.category = filters.category;
    if (filters.brand) cleanFilters.brand = filters.brand;
    if (filters.minPrice) cleanFilters.minPrice = filters.minPrice;
    if (filters.maxPrice) cleanFilters.maxPrice = filters.maxPrice;

    const products = await productService.searchProducts(
      cleanFilters,
      currentPage,
      pageSize,
      sortBy,
      sortDir
    );

    console.log("Products from API:", products); // must show array

    setProducts(products);
    setTotalElements(products.length);
    setTotalPages(1); // backend already paged it
  } catch (err) {
    setError('Failed to load products. Please try again.');
  } finally {
    setLoading(false);
  }
};

  const handleFilterChange = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(0);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({ category: '', brand: '', minPrice: '', maxPrice: '' });
    setSearchTerm('');
    setCurrentPage(0);
  }, []);

  const handleSortChange = (e) => {
    const [newSort, newDir] = e.target.value.split(':');
    setSortBy(newSort); setSortDir(newDir); setCurrentPage(0);
  };

  const productCards = useMemo(() => products.map(p => <ProductCard key={p.id} product={p} />), [products]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length + (searchTerm ? 1 : 0);

  return (
    <div className="catalog-page">
      {/* Hero Header */}
      <div className="catalog-hero">
        <div className="container">
          <h1 className="catalog-title">Product Catalog</h1>
          <p className="catalog-sub">Discover {totalElements} amazing products</p>
        </div>
      </div>

      <div className="container">
        {/* Toolbar */}
        <div className="catalog-toolbar">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(0); }}
            />
            {searchTerm && <button className="clear-search" onClick={() => { setSearchTerm(''); setCurrentPage(0); }}>✕</button>}
          </div>

          <div className="toolbar-right">
            <button className={`btn btn-secondary filter-toggle ${activeFilterCount > 0 ? 'has-filters' : ''}`}
              onClick={() => setShowFilters(!showFilters)}>
              ⚙ Filters {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
            </button>

            <select className="input sort-select" value={`${sortBy}:${sortDir}`} onChange={handleSortChange}>
              <option value="createdAt:DESC">Newest First</option>
              <option value="createdAt:ASC">Oldest First</option>
              <option value="price:ASC">Price: Low → High</option>
              <option value="price:DESC">Price: High → Low</option>
              <option value="name:ASC">Name: A → Z</option>
              <option value="name:DESC">Name: Z → A</option>
            </select>

            <select className="input size-select" value={pageSize} onChange={(e) => { setPageSize(+e.target.value); setCurrentPage(0); }}>
              <option value={12}>12 / page</option>
              <option value={24}>24 / page</option>
              <option value={48}>48 / page</option>
            </select>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="filter-panel fade-in">
            <div className="filter-grid">
              <div className="filter-item">
                <label>Category</label>
                <select className="input" value={filters.category} onChange={(e) => handleFilterChange('category', e.target.value)}>
                  <option value="">All Categories</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="filter-item">
                <label>Brand</label>
                <input className="input" type="text" placeholder="e.g. Apple, Nike..."
                  value={filters.brand} onChange={(e) => handleFilterChange('brand', e.target.value)} />
              </div>
              <div className="filter-item">
                <label>Min Price ($)</label>
                <input className="input" type="number" placeholder="0" min="0"
                  value={filters.minPrice} onChange={(e) => handleFilterChange('minPrice', e.target.value)} />
              </div>
              <div className="filter-item">
                <label>Max Price ($)</label>
                <input className="input" type="number" placeholder="10000" min="0"
                  value={filters.maxPrice} onChange={(e) => handleFilterChange('maxPrice', e.target.value)} />
              </div>
            </div>
            {activeFilterCount > 0 && (
              <button className="btn btn-secondary btn-sm" onClick={clearFilters}>Clear All Filters</button>
            )}
          </div>
        )}

        {/* Results Info */}
        <div className="results-info">
          <span>{loading ? 'Loading...' : `Showing ${products.length} of ${totalElements} products`}</span>
          {activeFilterCount > 0 && <button className="clear-all-btn" onClick={clearFilters}>Clear filters ✕</button>}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="page-loader">
            <div className="spinner"></div>
            <span>Loading products...</span>
          </div>
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>No products found</h3>
            <p>Try adjusting your search or filters</p>
            <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
          </div>
        ) : (
          <div className="products-grid">{productCards}</div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="pagination">
            <button className="btn btn-secondary btn-sm" onClick={() => setCurrentPage(0)} disabled={currentPage === 0}>«</button>
            <button className="btn btn-secondary btn-sm" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 0}>‹ Prev</button>

            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              let page;
              if (totalPages <= 7) page = i;
              else if (currentPage < 4) page = i;
              else if (currentPage > totalPages - 5) page = totalPages - 7 + i;
              else page = currentPage - 3 + i;
              return (
                <button key={page} className={`btn btn-sm ${currentPage === page ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setCurrentPage(page)}>
                  {page + 1}
                </button>
              );
            })}

            <button className="btn btn-secondary btn-sm" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages - 1}>Next ›</button>
            <button className="btn btn-secondary btn-sm" onClick={() => setCurrentPage(totalPages - 1)} disabled={currentPage === totalPages - 1}>»</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;
