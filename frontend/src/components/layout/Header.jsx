import React from 'react';

const Header = ({ user, toggleSidebar, sidebarCollapsed }) => {
    // Get initials from name
    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    return (
        <header className="flex-none h-[60px] bg-surface-light dark:bg-surface-dark border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 z-20 shadow-sm">
            {/* Left: Menu Toggle & Logo */}
            <div className="flex items-center gap-3">
                {/* Mobile Menu Button */}
                <button 
                    onClick={toggleSidebar}
                    className="text-primary hover:text-primary-dark dark:text-gray-400 dark:hover:text-white transition-colors md:hidden"
                >
                    <span className="material-icons-outlined text-2xl">menu</span>
                </button>

                {/* Logo for mobile */}
                <div className="md:hidden flex items-center gap-2">
                    <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center shadow-sm">
                        <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="currentColor">
                            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z"/>
                            <path d="M7 8h2v8H7zm4 0h2v8h-2zm4 0h2v8h-2z" opacity="0.6"/>
                        </svg>
                    </div>
                    <span className="text-lg font-bold text-primary dark:text-white">VCH</span>
                </div>

                {/* Page Title - Hidden when sidebar collapsed on desktop */}
                <h1 className={`text-lg font-semibold text-primary dark:text-white tracking-tight hidden md:block ${sidebarCollapsed ? '' : 'lg:hidden'}`}>
                    VCH POS
                </h1>
            </div>

            {/* Right: User Profile */}
            <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-primary dark:text-white">
                        {user?.name || user?.username || 'Admin'}
                    </p>
                    <p className="text-xs text-gray-400 capitalize">
                        {user?.role || 'Manager'}
                    </p>
                </div>
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border border-gray-100 dark:border-gray-700">
                    <span className="text-sm font-semibold text-primary">
                        {getInitials(user?.name || user?.username)}
                    </span>
                </div>
            </div>
        </header>
    );
};

export default Header;
