import React from 'react';

export const SkeletonRow = ({ cols = 5 }) => (
    <tr className="animate-pulse">
        {[...Array(cols)].map((_, i) => (
            <td key={i} className="px-5 py-4">
                <div className="flex items-center gap-3">
                    {i === 0 && <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700"></div>}
                    <div className={`h-4 bg-gray-200 dark:bg-gray-700 rounded ${i === 0 ? 'w-32' : 'w-full'}`}></div>
                </div>
            </td>
        ))}
    </tr>
);

export const SkeletonCard = () => (
    <div className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 animate-pulse">
        <div className="flex justify-between items-start mb-2">
            <div className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 w-10 h-10"></div>
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-full w-12"></div>
        </div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20 mb-1"></div>
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
    </div>
);

export const SkeletonText = ({ lines = 3, className = '' }) => (
    <div className={`space-y-2 animate-pulse ${className}`}>
        {[...Array(lines)].map((_, i) => (
            <div 
                key={i} 
                className="h-4 bg-gray-200 dark:bg-gray-700 rounded"
                style={{ width: i === lines - 1 ? '60%' : '100%' }}
            ></div>
        ))}
    </div>
);

export const SkeletonAvatar = ({ size = 'md' }) => {
    const sizes = {
        sm: 'w-8 h-8',
        md: 'w-10 h-10',
        lg: 'w-16 h-16',
    };
    return (
        <div className={`${sizes[size]} rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse`}></div>
    );
};

export default { SkeletonRow, SkeletonCard, SkeletonText, SkeletonAvatar };
