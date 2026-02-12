import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import './App.css';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';


function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
      <Navbar/>
      <Routes>
  {/* Home page shows products */}
  <Route path="/" element={<ProductList />} />

  {/* Auth pages */}
  <Route path="/login" element={<Login />} />
  <Route path="/signup" element={<Signup />} />
  <Route path="/forgot-password" element={<ForgotPassword />} />
  <Route path="/reset-password" element={<ResetPassword />} />

  {/* Product pages */}
  <Route path="/products" element={<ProductList />} />
  <Route path="/products/:id" element={<ProductDetail />} />

  {/* Protected pages */}
  <Route 
    path="/dashboard" 
    element={
      <PrivateRoute>
        <Dashboard />
      </PrivateRoute>
    } 
  />

  <Route 
    path="/admin" 
    element={
      <AdminRoute>
        <AdminPanel />
      </AdminRoute>
    } 
  />
</Routes>

        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;