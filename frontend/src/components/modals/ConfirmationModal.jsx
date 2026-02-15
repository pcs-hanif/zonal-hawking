import React from 'react';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, type = 'danger', loading = false }) => {
    if (!isOpen) return null;

    const typeStyles = {
        danger: {
            icon: 'warning',
            iconColor: 'text-red-500',
            iconBg: 'bg-red-50 dark:bg-red-900/20',
            button: 'bg-red-500 hover:bg-red-600 text-white',
        },
        warning: {
            icon: 'error_outline',
            iconColor: 'text-orange-500',
            iconBg: 'bg-orange-50 dark:bg-orange-900/20',
            button: 'bg-orange-500 hover:bg-orange-600 text-white',
        },
        info: {
            icon: 'info',
            iconColor: 'text-blue-500',
            iconBg: 'bg-blue-50 dark:bg-blue-900/20',
            button: 'bg-blue-500 hover:bg-blue-600 text-white',
        },
    };

    const style = typeStyles[type] || typeStyles.danger;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-sm animate-in fade-in zoom-in duration-200">
                <div className="p-6 text-center">
                    {/* Icon */}
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${style.iconBg} flex items-center justify-center`}>
                        <span className={`material-icons-outlined text-3xl ${style.iconColor}`}>{style.icon}</span>
                    </div>

                    {/* Title & Message */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                        {message}
                    </p>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onConfirm}
                            disabled={loading}
                            className={`flex-1 px-4 py-2.5 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${style.button} disabled:opacity-70`}
                        >
                            {loading && (
                                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            )}
                            {loading ? 'Processing...' : 'Confirm'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
