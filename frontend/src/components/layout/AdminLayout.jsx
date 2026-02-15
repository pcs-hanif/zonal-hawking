import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const AdminLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check authentication
        const token = localStorage.getItem('access_token');
        const userData = localStorage.getItem('user');
        
        if (token && userData && userData !== 'undefined' && userData !== 'null') {
            try {
                const parsedUser = JSON.parse(userData);
                if (parsedUser && typeof parsedUser === 'object') {
                    setUser(parsedUser);
                    setIsAuthenticated(true);
                }
            } catch (err) {
                console.error('Failed to parse user data:', err);
                // Clear invalid data
                localStorage.removeItem('user');
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
            }
        }
        setIsLoading(false);
    }, []);

    // Show loading state while checking auth
    if (isLoading) {
        return (
            <div className="bg-background-light dark:bg-background-dark min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-gray-500">Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    const toggleCollapse = () => {
        setSidebarCollapsed(!sidebarCollapsed);
    };

    return (
        <div className="bg-background-light dark:bg-background-dark text-primary dark:text-gray-300 font-display min-h-screen overflow-hidden">
            <div className="relative flex flex-col h-screen overflow-hidden">
                <Header 
                    user={user} 
                    toggleSidebar={toggleSidebar}
                    sidebarCollapsed={sidebarCollapsed}
                />
                <div className="flex flex-1 overflow-hidden relative">
                    <Sidebar 
                        isOpen={sidebarOpen} 
                        closeSidebar={closeSidebar}
                        collapsed={sidebarCollapsed}
                        toggleCollapse={toggleCollapse}
                    />
                    <main 
                        className={`flex-1 overflow-y-auto overflow-x-hidden bg-background-light dark:bg-background-dark p-4 md:p-6 pb-24 transition-all duration-300`}
                    >
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
