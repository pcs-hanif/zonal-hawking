import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Login from "./pages/Login";
import Dashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import AdminLayout from "./components/layout/AdminLayout";

// Wrapper component untuk AdminLayout dengan Outlet
const AdminLayoutWrapper = () => (
    <AdminLayout>
        <Outlet />
    </AdminLayout>
);

// Placeholder components untuk menu lain
const PlaceholderPage = ({ title, icon }) => (
    <div className="text-center py-20">
        <span className="material-icons-outlined text-6xl text-gray-200 dark:text-gray-700 mb-4">{icon}</span>
        <h2 className="text-xl font-semibold text-primary dark:text-white mb-2">{title}</h2>
        <p className="text-gray-500">This page is under development</p>
    </div>
);

function App() {
    return (
        <Router>
            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                
                {/* Admin Routes dengan Layout */}
                <Route element={<AdminLayoutWrapper />}>
                    <Route path="/admin/dashboard" element={<Dashboard />} />
                    <Route path="/admin/inventory/category" element={<PlaceholderPage title="Product Category" icon="category" />} />
                    <Route path="/admin/inventory/product" element={<PlaceholderPage title="Product Management" icon="shopping_bag" />} />
                    <Route path="/admin/users" element={<Users />} />
                    <Route path="/admin/shift" element={<PlaceholderPage title="Shift Management" icon="schedule" />} />
                    <Route path="/admin/transaction" element={<PlaceholderPage title="Transaction History" icon="receipt_long" />} />
                </Route>
                
                {/* Default Redirects */}
                <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
