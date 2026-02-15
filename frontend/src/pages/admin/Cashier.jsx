import React, { useState, useEffect } from 'react';
import AddCashierModal from '../../components/modals/AddCashierModal';
import EditCashierModal from '../../components/modals/EditCashierModal';
import ChangePasswordModal from '../../components/modals/ChangePasswordModal';
import Alert from '../../components/Alert';

const Cashier = () => {
    const [cashiers, setCashiers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState(null);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        pages: 0,
    });
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Modals state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [selectedCashier, setSelectedCashier] = useState(null);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setPagination(prev => ({ ...prev, page: 1 }));
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    // Fetch cashiers
    const fetchCashiers = async () => {
        setLoading(true);
        try {
            const query = new URLSearchParams({
                page: String(pagination.page),
                limit: String(pagination.limit),
            });
            if (debouncedSearch) query.append('search', debouncedSearch);

            const response = await fetch(`http://localhost:8080/api/admin/cashiers?${query}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
                },
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch cashiers');

            setCashiers(data.cashiers || []);
            setPagination({
                page: data.page,
                limit: data.limit,
                total: data.total,
                pages: data.pages,
            });
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCashiers();
    }, [pagination.page, pagination.limit, debouncedSearch]);

    // Toggle active status
    const handleToggleActive = async (cashier) => {
        try {
            const response = await fetch(`http://localhost:8080/api/admin/cashiers/${cashier.id}/toggle`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
                },
                body: JSON.stringify({ active: !cashier.active }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error);

            setAlert({ type: 'success', message: data.message });
            fetchCashiers();
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        }
    };

    // Delete cashier
    const handleDelete = async (cashier) => {
        if (!confirm(`Are you sure you want to delete cashier "${cashier.username}"?`)) return;

        try {
            const response = await fetch(`http://localhost:8080/api/admin/cashiers/${cashier.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
                },
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error);

            setAlert({ type: 'success', message: data.message });
            fetchCashiers();
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        }
    };

    // Open edit modal
    const openEditModal = (cashier) => {
        setSelectedCashier(cashier);
        setIsEditModalOpen(true);
    };

    // Open password modal
    const openPasswordModal = (cashier) => {
        setSelectedCashier(cashier);
        setIsPasswordModalOpen(true);
    };

    // Pagination controls
    const pageNumbers = [];
    for (let i = 1; i <= pagination.pages; i++) {
        if (
            i === 1 ||
            i === pagination.pages ||
            (i >= pagination.page - 1 && i <= pagination.page + 1)
        ) {
            pageNumbers.push(i);
        } else if (pageNumbers[pageNumbers.length - 1] !== '...') {
            pageNumbers.push('...');
        }
    }

    return (
        <div>
            {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-primary dark:text-white">Cashier Management</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your cashier accounts</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors shadow-sm"
                >
                    <span className="material-icons-outlined text-[18px]">add</span>
                    Add Cashier
                </button>
            </div>

            {/* Search */}
            <div className="mb-6">
                <div className="relative max-w-md">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400">search</span>
                    <input
                        type="text"
                        placeholder="Search by username or name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/50 dark:bg-gray-800/30">
                            <tr>
                                <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Cashier</th>
                                <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Username</th>
                                <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Status</th>
                                <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-5 py-12 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                            <p className="text-sm text-gray-500">Loading cashiers...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : cashiers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-5 py-12 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <span className="material-icons-outlined text-4xl text-gray-300">person_off</span>
                                            <p className="text-sm text-gray-500">No cashiers found</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                cashiers.map((cashier) => (
                                    <tr key={cashier.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <span className="text-sm font-semibold text-primary">
                                                        {(cashier.name || cashier.username).charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">{cashier.name || '-'}</p>
                                                    <p className="text-xs text-gray-500">{new Date(cashier.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">
                                            {cashier.username}
                                        </td>
                                        <td className="px-5 py-4 text-center">
                                            <button
                                                onClick={() => handleToggleActive(cashier)}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                                                    cashier.active ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
                                                }`}
                                            >
                                                <span
                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                        cashier.active ? 'translate-x-6' : 'translate-x-1'
                                                    }`}
                                                />
                                            </button>
                                            <span className={`ml-2 text-xs ${cashier.active ? 'text-green-600' : 'text-gray-400'}`}>
                                                {cashier.active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => openPasswordModal(cashier)}
                                                    className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                                    title="Change Password"
                                                >
                                                    <span className="material-icons-outlined text-[18px]">key</span>
                                                </button>
                                                <button
                                                    onClick={() => openEditModal(cashier)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <span className="material-icons-outlined text-[18px]">edit</span>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(cashier)}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <span className="material-icons-outlined text-[18px]">delete</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} entries
                        </p>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                                disabled={pagination.page === 1}
                                className="p-2 text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <span className="material-icons-outlined text-[18px]">chevron_left</span>
                            </button>
                            {pageNumbers.map((num, idx) => (
                                num === '...' ? (
                                    <span key={idx} className="px-2 text-gray-400">...</span>
                                ) : (
                                    <button
                                        key={num}
                                        onClick={() => setPagination(p => ({ ...p, page: num }))}
                                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                                            pagination.page === num
                                                ? 'bg-primary text-white'
                                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                                        }`}
                                    >
                                        {num}
                                    </button>
                                )
                            ))}
                            <button
                                onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                                disabled={pagination.page === pagination.pages}
                                className="p-2 text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <span className="material-icons-outlined text-[18px]">chevron_right</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modals */}
            <AddCashierModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSuccess={fetchCashiers}
            />
            <EditCashierModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={fetchCashiers}
                cashier={selectedCashier}
            />
            <ChangePasswordModal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                onSuccess={fetchCashiers}
                cashier={selectedCashier}
            />
        </div>
    );
};

export default Cashier;
