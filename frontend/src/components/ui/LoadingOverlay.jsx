import React from 'react';

const LoadingOverlay = ({ isLoading, text = 'Loading...', children }) => {
    if (!isLoading) return children;

    return (
        <div className="relative">
            {children}
            <div className="absolute inset-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-[1px] flex items-center justify-center z-10 rounded-xl">
                <div className="flex flex-col items-center gap-3">
                    <div className="relative">
                        <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                        <div className="absolute inset-0 w-10 h-10 border-3 border-transparent border-t-primary/40 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                    </div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{text}</p>
                </div>
            </div>
        </div>
    );
};

export const LoadingSpinner = ({ size = 'md', text = '' }) => {
    const sizes = {
        sm: 'w-5 h-5 border-2',
        md: 'w-8 h-8 border-3',
        lg: 'w-12 h-12 border-4',
    };

    return (
        <div className="flex flex-col items-center gap-3">
            <div className={`${sizes[size]} border-primary/20 border-t-primary rounded-full animate-spin`}></div>
            {text && <p className="text-sm text-gray-500">{text}</p>}
        </div>
    );
};

export const PageLoader = () => (
    <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-primary/10 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-500 font-medium">Loading...</p>
        </div>
    </div>
);

export const TableLoading = ({ rows = 5, cols = 5 }) => (
    <div className="animate-pulse">
        {[...Array(rows)].map((_, rowIdx) => (
            <div key={rowIdx} className="flex items-center gap-4 px-5 py-4 border-b border-gray-100 dark:border-gray-800">
                {[...Array(cols)].map((_, colIdx) => (
                    <div 
                        key={colIdx} 
                        className={`h-4 bg-gray-200 dark:bg-gray-700 rounded ${colIdx === 0 ? 'w-32' : 'flex-1'}`}
                    ></div>
                ))}
            </div>
        ))}
    </div>
);

export default LoadingOverlay;
