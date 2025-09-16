import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Inventory from './pages/Inventory';
import ItemDetail from './pages/ItemDetail';
import { AddItem } from './pages/AddItem';
import { EditItem } from './pages/EditItem';
import ArchivedItems from './pages/ArchivedItems';
import ArchivedItemDetail from './pages/ArchivedItemDetail';
import Users from './pages/Users';
import { AddUser } from './pages/AddUser';
import { EditUser } from './pages/EditUser';
import Profile from './pages/Profile';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<ProtectedRoute allowedRoles={[ 'admin','manager','barista' ]}><Profile /></ProtectedRoute>} />
          {/* Inventory */}
          <Route path="/inventory" element={<ProtectedRoute allowedRoles={[ 'admin','manager','barista' ]}><Inventory /></ProtectedRoute>} />
          <Route path="/inventory/add" element={<ProtectedRoute allowedRoles={[ 'admin','manager' ]}><AddItem /></ProtectedRoute>} />
          <Route path="/inventory/edit/:id" element={<ProtectedRoute allowedRoles={[ 'admin','manager' ]}><EditItem /></ProtectedRoute>} />
          <Route path="/inventory/:id" element={<ProtectedRoute allowedRoles={[ 'admin','manager','barista' ]}><ItemDetail /></ProtectedRoute>} />
          {/* Archived */}
          <Route path="/inventory/archived" element={<ProtectedRoute allowedRoles={['admin']}><ArchivedItems /></ProtectedRoute>} />
          <Route path="/inventory/archived/:id" element={<ProtectedRoute allowedRoles={['admin']}><ArchivedItemDetail /></ProtectedRoute>} />
          {/* Users */}
          <Route path="/users" element={<ProtectedRoute allowedRoles={['admin']}><Users /></ProtectedRoute>} />
          <Route path="/users/add" element={<ProtectedRoute allowedRoles={['admin']}><AddUser /></ProtectedRoute>} />
          <Route path="/users/edit/:id" element={<ProtectedRoute allowedRoles={['admin']}><EditUser /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/inventory" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
export default App;