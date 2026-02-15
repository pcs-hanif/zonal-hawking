import React, { useEffect, useState } from 'react';

const Alert = ({ type = 'info', message, onClose, duration = 3000 }) => {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setVisible(false);
            if (onClose) onClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    if (!visible) return null;

    const styles = {
        success: {
            bg: 'bg-green-50 dark:bg-green-900/20',
            border: 'border-green-200 dark:border-green-800',
            text: 'text-green-800 dark:text-green-200',
            icon: 'check_circle',
            iconColor: 'text-green-500'
        },
        error: {
            bg: 'bg-red-50 dark:bg-red-900/20',
            border: 'border-red-200 dark:border-red-800',
            text: 'text-red-800 dark:text-red-200',
            icon: 'error',
            iconColor: 'text-red-500'
        },
        info: {
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            border: 'border-blue-200 dark:border-blue-800',
            text: 'text-blue-800 dark:text-blue-200',
            icon: 'info',
            iconColor: 'text-blue-500'
        }
    };

    const currentStyle = styles[type] || styles.info;

    return (
        <div className={`fixed top-4 right-4 z-50 flex items-center p-4 mb-4 text-sm rounded-lg border shadow-lg transition-all duration-300 transform translate-y-0 opacity-100 ${currentStyle.bg} ${currentStyle.border} ${currentStyle.text}`} role="alert">
            <span className={`material-icons-outlined text-xl mr-3 ${currentStyle.iconColor}`}>
                {currentStyle.icon}
            </span>
            <div className="font-medium mr-2">
                {message}
            </div>
            <button 
                onClick={() => setVisible(false)} 
                className={`ml-auto -mx-1.5 -my-1.5 rounded-lg focus:ring-2 p-1.5 inline-flex items-center justify-center h-8 w-8 hover:bg-white/20 transition-colors`} 
                aria-label="Close"
            >
                <span className="material-icons-outlined text-lg">close</span>
            </button>
        </div>
    );
};

export default Alert;
