import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';

const Sidebar = ({ isOpen, closeSidebar, collapsed, toggleCollapse }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [inventoryOpen, setInventoryOpen] = useState(false);

    // Auto-expand inventory if child route is active
    const isInventoryActive = location.pathname.includes('/admin/inventory');

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const toggleInventory = () => {
        if (collapsed) {
            toggleCollapse();
        }
        setInventoryOpen(!inventoryOpen);
    };

    const navLinkClass = ({ isActive }) => 
        `flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all group ${
            isActive 
                ? 'bg-primary/10 text-primary dark:text-primary' 
                : 'text-gray-500 hover:text-primary hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white'
        } ${collapsed ? 'justify-center' : ''}`;

    const submenuLinkClass = (isActive) =>
        `block py-1.5 text-sm transition-colors ${
            isActive
                ? 'text-primary font-medium'
                : 'text-gray-500 hover:text-primary dark:text-gray-400 dark:hover:text-white'
        }`;

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed md:static inset-y-0 left-0 flex-col bg-surface-light dark:bg-surface-dark 
                border-r border-gray-200 dark:border-gray-800 h-full z-30 transform transition-all duration-300 ease-in-out
                flex
                ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                ${collapsed ? 'w-[70px]' : 'w-[260px]'}
            `}>
                {/* Header with Logo & Toggle */}
                <div className={`h-[60px] border-b border-gray-100 dark:border-gray-800 flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
                    {!collapsed ? (
                        <>
                            {/* Full Logo */}
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-sm">
                                    <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor">
                                        <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z"/>
                                        <path d="M7 8h2v8H7zm4 0h2v8h-2zm4 0h2v8h-2z" opacity="0.6"/>
                                    </svg>
                                </div>
                                <span className="text-lg font-bold text-primary dark:text-white">
                                    VCH <span className="text-primary">POS</span>
                                </span>
                            </div>
                            {/* Collapse Button - Minimal */}
                            <button 
                                onClick={toggleCollapse}
                                className="p-1.5 rounded-md text-gray-400 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                                title="Collapse"
                            >
                                <span className="material-icons-outlined text-[18px]">menu_open</span>
                            </button>
                        </>
                    ) : (
                        <>
                            {/* Collapsed Logo */}
                            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center shadow-sm cursor-pointer hover:opacity-90 transition-opacity" onClick={toggleCollapse}>
                                <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor">
                                    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z"/>
                                    <path d="M7 8h2v8H7zm4 0h2v8h-2zm4 0h2v8h-2z" opacity="0.6"/>
                                </svg>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-3">
                    {/* Navigation */}
                    <nav className="space-y-1">
                        {/* Dashboard */}
                        <NavLink 
                            to="/admin/dashboard" 
                            className={navLinkClass}
                            onClick={closeSidebar}
                            title={collapsed ? "Dashboard" : ""}
                        >
                            <span className="material-icons-outlined text-[20px]">dashboard</span>
                            {!collapsed && <span>Dashboard</span>}
                        </NavLink>

                        {/* Inventory with Submenu */}
                        <div>
                            <button
                                onClick={toggleInventory}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 text-gray-500 hover:text-primary hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white rounded-lg transition-all group ${collapsed ? 'justify-center' : ''}`}
                                title={collapsed ? "Inventory" : ""}
                            >
                                <span className="material-icons-outlined text-[20px]">inventory_2</span>
                                {!collapsed && (
                                    <>
                                        <span className="font-medium flex-1 text-left">Inventory</span>
                                        <span className={`material-icons-outlined text-[16px] transition-transform duration-200 ${(inventoryOpen || isInventoryActive) ? 'rotate-180' : ''}`}>
                                            expand_more
                                        </span>
                                    </>
                                )}
                            </button>
                            
                            {/* Submenu - Deep indentation */}
                            {!collapsed && (inventoryOpen || isInventoryActive) && (
                                <div className="mt-1 ml-4 pl-4 border-l-2 border-gray-200 dark:border-gray-700 space-y-1">
                                    <NavLink 
                                        to="/admin/inventory/category" 
                                        className={({ isActive }) => `${submenuLinkClass(isActive)} flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800`}
                                        onClick={closeSidebar}
                                    >
                                        <span className="material-icons-outlined text-[14px] text-gray-400">category</span>
                                        <span>Category</span>
                                    </NavLink>
                                    <NavLink 
                                        to="/admin/inventory/product" 
                                        className={({ isActive }) => `${submenuLinkClass(isActive)} flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800`}
                                        onClick={closeSidebar}
                                    >
                                        <span className="material-icons-outlined text-[14px] text-gray-400">shopping_bag</span>
                                        <span>Product</span>
                                    </NavLink>
                                </div>
                            )}
                        </div>

                        {/* User Management */}
                        <NavLink 
                            to="/admin/users" 
                            className={navLinkClass}
                            onClick={closeSidebar}
                            title={collapsed ? "User Management" : ""}
                        >
                            <span className="material-icons-outlined text-[20px]">group</span>
                            {!collapsed && <span>Users</span>}
                        </NavLink>

                        {/* Shift */}
                        <NavLink 
                            to="/admin/shift" 
                            className={navLinkClass}
                            onClick={closeSidebar}
                            title={collapsed ? "Shift" : ""}
                        >
                            <span className="material-icons-outlined text-[20px]">schedule</span>
                            {!collapsed && <span>Shift</span>}
                        </NavLink>

                        {/* Transaction */}
                        <NavLink 
                            to="/admin/transaction" 
                            className={navLinkClass}
                            onClick={closeSidebar}
                            title={collapsed ? "Transaction" : ""}
                        >
                            <span className="material-icons-outlined text-[20px]">receipt_long</span>
                            {!collapsed && <span>Transaction</span>}
                        </NavLink>
                    </nav>
                </div>

                {/* Logout */}
                <div className="p-3 border-t border-gray-100 dark:border-gray-800">
                    <button 
                        onClick={handleLogout}
                        className={`flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors ${collapsed ? 'justify-center' : ''}`}
                        title={collapsed ? "Sign Out" : ""}
                    >
                        <span className="material-icons-outlined text-[18px]">logout</span>
                        {!collapsed && <span>Sign Out</span>}
                    </button>
                </div>
            </aside>

            {/* Expand Button - Floating (only when collapsed) */}
            {collapsed && (
                <button
                    onClick={toggleCollapse}
                    className="hidden md:flex fixed left-[70px] top-[70px] z-20 w-6 h-7 bg-surface-light dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-r-md items-center justify-center text-gray-400 hover:text-primary shadow-sm hover:shadow-md transition-all"
                    title="Expand"
                >
                    <span className="material-icons-outlined text-[14px]">chevron_right</span>
                </button>
            )}
        </>
    );
};

export default Sidebar;
