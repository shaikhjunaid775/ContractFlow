import React from 'react'; import ReactDOM from 'react-dom/client'; import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css'; import { AuthProvider, useAuth } from './context/AuthContext'; import { RES } from './resources'; import Resource from './components/Resource';
import Login from './pages/Login'; import AppLayout from './layouts/AppLayout'; import Contracts from './pages/Contracts'; import ContractDetail from './pages/ContractDetail'; import Dashboard from './pages/Dashboard'; import Approvals from './pages/Approvals'; import Audit from './pages/Audit'; import Reports from './pages/Reports'; import Settings from './pages/Settings';
function Guard({ children }) { const { user, ready } = useAuth(); if (!ready) return null; return user ? children : <Navigate to="/login" replace />; }
const Admin = ({ children }) => useAuth().user.role === 'Super Admin' ? children : <Navigate to="/" replace />;
ReactDOM.createRoot(document.getElementById('root')).render(<AuthProvider><BrowserRouter><Routes>
  <Route path="/login" element={<Login />} />
  <Route element={<Guard><AppLayout /></Guard>}><Route path="/" element={<Dashboard />} /><Route path="/contracts" element={<Contracts />} /><Route path="/contracts/:id" element={<ContractDetail />} />
    {['requests', 'templates', 'clauses', 'obligations', 'renewals', 'documents'].map(k => <Route key={k} path={`/${k}`} element={<Resource cfg={RES[k]} />} />)}
    <Route path="/approvals" element={<Approvals />} /><Route path="/reports" element={<Reports />} /><Route path="/audit" element={<Audit />} /><Route path="/settings" element={<Admin><Settings /></Admin>} /></Route>
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes></BrowserRouter></AuthProvider>);
