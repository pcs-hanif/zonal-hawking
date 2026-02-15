import React from 'react';
import StatCard from '../../components/ui/StatCard';

const Dashboard = () => {
    // Sample data - in real app, fetch from API
    const stats = [
        { icon: 'payments', title: 'Total Revenue', value: 'Rp 12.5M', change: '+12%', color: 'green' },
        { icon: 'shopping_cart', title: 'Total Orders', value: '145', change: '+5%', color: 'blue' },
        { icon: 'people', title: 'New Customers', value: '32', change: '0%', color: 'purple' },
        { icon: 'pending_actions', title: 'Pending Orders', value: '4', change: 'Action', color: 'orange' },
    ];

    const transactions = [
        { id: 'TRX-8821', time: '10:42 AM', amount: 'Rp 45.000', status: 'success' },
        { id: 'TRX-8820', time: '10:15 AM', amount: 'Rp 120.000', status: 'success' },
        { id: 'TRX-8819', time: '09:55 AM', amount: 'Rp 75.500', status: 'pending' },
        { id: 'TRX-8818', time: '09:30 AM', amount: 'Rp 210.000', status: 'success' },
        { id: 'TRX-8817', time: '09:12 AM', amount: 'Rp 15.000', status: 'failed' },
    ];

    const chartData = [
        { day: 'Mon', height: '40%' },
        { day: 'Tue', height: '65%' },
        { day: 'Wed', height: '55%' },
        { day: 'Thu', height: '80%' },
        { day: 'Fri', height: '95%', isActive: true },
        { day: 'Sat', height: '70%' },
        { day: 'Sun', height: '50%' },
    ];

    const getStatusBadge = (status) => {
        const classes = {
            success: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
            failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        };
        return classes[status] || classes.success;
    };

    return (
        <div>
            {/* Mobile Welcome */}
            <div className="mb-6 md:hidden">
                <h2 className="text-2xl font-bold text-primary dark:text-white">Hello!</h2>
                <p className="text-gray-500 text-sm">Here&apos;s what&apos;s happening today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {stats.map((stat, index) => (
                    <StatCard key={index} {...stat} />
                ))}
            </div>

            {/* Sales Overview Chart */}
            <div className="bg-surface-light dark:bg-surface-dark p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 mb-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-semibold text-primary dark:text-white">Sales Overview</h3>
                    <select className="bg-gray-50 dark:bg-gray-800 border-none text-xs text-gray-500 rounded-lg py-1 px-3 focus:ring-0 cursor-pointer">
                        <option>This Week</option>
                        <option>Last Week</option>
                    </select>
                </div>
                <div className="relative h-48 w-full flex items-end justify-between px-2 gap-2">
                    {/* Grid Lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none z-0 pb-6">
                        {[1, 2, 3, 4].map((_, i) => (
                            <div key={i} className="w-full h-px bg-gray-100 dark:bg-gray-800 border-dashed"></div>
                        ))}
                    </div>
                    
                    {/* Bars */}
                    <div className="relative z-10 w-full flex items-end justify-between h-full pb-6 pt-4">
                        {chartData.map((item, index) => (
                            <div key={index} className="flex flex-col items-center gap-2 group w-1/7">
                                <div className="w-1.5 h-full bg-gray-100 dark:bg-gray-800 rounded-full relative overflow-hidden">
                                    <div 
                                        className={`absolute bottom-0 w-full rounded-full transition-all ${
                                            item.isActive 
                                                ? 'bg-primary shadow-lg shadow-primary/30' 
                                                : 'bg-primary/40 group-hover:bg-primary'
                                        }`}
                                        style={{ height: item.height }}
                                    ></div>
                                </div>
                                <span className={`text-[10px] font-medium ${item.isActive ? 'text-primary' : 'text-gray-400'}`}>
                                    {item.day}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                    <h3 className="font-semibold text-primary dark:text-white">Recent Transactions</h3>
                    <a className="text-xs text-primary font-medium hover:underline" href="#">View All</a>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/50 dark:bg-gray-800/30">
                            <tr>
                                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</th>
                                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Amount</th>
                                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {transactions.map((trx) => (
                                <tr key={trx.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-5 py-4 text-sm font-medium text-primary dark:text-white">{trx.id}</td>
                                    <td className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400">{trx.time}</td>
                                    <td className="px-5 py-4 text-sm font-semibold text-primary dark:text-white text-right">{trx.amount}</td>
                                    <td className="px-5 py-4 text-center">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadge(trx.status)}`}>
                                            {trx.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-8 text-center text-xs text-gray-400 pb-4">
                <p>© 2023 VCH POS System. All rights reserved.</p>
            </div>
        </div>
    );
};

export default Dashboard;
