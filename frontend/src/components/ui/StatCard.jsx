import React from 'react';

const StatCard = ({ icon, title, value, change, changeType, color }) => {
    const colorClasses = {
        green: {
            bg: 'bg-green-50 dark:bg-green-900/20',
            text: 'text-green-600 dark:text-green-400',
            badge: 'bg-green-50 dark:bg-green-900/20 text-green-600'
        },
        blue: {
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            text: 'text-blue-600 dark:text-blue-400',
            badge: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600'
        },
        purple: {
            bg: 'bg-purple-50 dark:bg-purple-900/20',
            text: 'text-purple-600 dark:text-purple-400',
            badge: 'bg-gray-50 dark:bg-gray-800 text-gray-500'
        },
        orange: {
            bg: 'bg-orange-50 dark:bg-orange-900/20',
            text: 'text-orange-600 dark:text-orange-400',
            badge: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600'
        }
    };

    const colors = colorClasses[color] || colorClasses.blue;

    return (
        <div className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 relative group hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
                <div className={`p-2 rounded-lg ${colors.bg} ${colors.text}`}>
                    <span className="material-icons-outlined text-xl">{icon}</span>
                </div>
                {change && (
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${colors.badge}`}>
                        {change}
                    </span>
                )}
            </div>
            <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">{title}</p>
                <h3 className="text-lg md:text-xl font-bold text-primary dark:text-white">{value}</h3>
            </div>
        </div>
    );
};

export default StatCard;
