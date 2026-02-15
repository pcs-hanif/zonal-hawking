import React, { useState, useEffect, useCallback, useRef } from 'react';
import AddUserModal from '../../components/modals/AddUserModal';
import EditUserModal from '../../components/modals/EditUserModal';
import ChangePasswordModal from '../../components/modals/ChangePasswordModal';
import ConfirmationModal from '../../components/modals/ConfirmationModal';
import Pagination from '../../components/ui/Pagination';
import Alert from '../../components/Alert';
import Button from '../../components/ui/Button';
import LoadingOverlay, { TableLoading } from '../../components/ui/LoadingOverlay';
import { userAPI } from '../../services/api';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState(null);
    
    // Pagination state
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [total, setTotal] = useState(0);
    const [pages, setPages] = useState(0);
    
    // Filter states
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    
    // Action loading states
    const [actionLoading, setActionLoading] = useState({
        toggle: null,  // user id being toggled
        delete: null,  // user id being deleted
    });
    
    // Track pending fetch
    const pendingFetch = useRef(null);

    // Modals state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    
    // Confirmation modal state
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        type: 'danger',
        title: '',
        message: '',
        onConfirm: null,
        loading: false,
    });

    // Debounce search - otomatis reset page
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1);
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    // Reset page when role filter changes
    useEffect(() => {
        setPage(1);
    }, [roleFilter]);

    // Fetch users function
    const fetchUsers = useCallback(async (currentPage, currentSearch, currentRole) => {
        if (pendingFetch.current) {
            pendingFetch.current = null;
        }
        
        const fetchId = Date.now();
        pendingFetch.current = fetchId;
        
        setLoading(true);
        try {
            const result = await userAPI.list(
                currentPage,
                limit,
                currentSearch,
                currentRole
            );

            if (pendingFetch.current !== fetchId) return;

            if (result.status === 'success') {
                const fetchedUsers = result.data || [];
                const meta = result.meta || { page: 1, limit: 10, total: 0, pages: 0 };
                
                if (currentPage > meta.pages && meta.pages > 0) {
                    setPage(1);
                } else {
                    setUsers(fetchedUsers);
                    setTotal(meta.total);
                    setPages(meta.pages);
                }
            } else {
                throw new Error(result.message);
            }
        } catch (err) {
            if (pendingFetch.current === fetchId) {
                setAlert({ type: 'error', message: err.message });
            }
        } finally {
            if (pendingFetch.current === fetchId) {
                setLoading(false);
            }
        }
    }, [limit]);

    // Effect to fetch data
    useEffect(() => {
        fetchUsers(page, debouncedSearch, roleFilter);
    }, [fetchUsers, page, debouncedSearch, roleFilter]);

    // Handle page change
    const handlePageChange = useCallback((newPage) => {
        if (newPage >= 1 && newPage <= pages) {
            setPage(newPage);
        }
    }, [pages]);

    // Toggle active status with confirmation
    const handleToggleActive = useCallback((user) => {
        const newStatus = !user.active;
        setSelectedUser(user);
        setConfirmModal({
            isOpen: true,
            type: newStatus ? 'info' : 'warning',
            title: newStatus ? 'Enable User?' : 'Disable User?',
            message: `Are you sure you want to ${newStatus ? 'enable' : 'disable'} user "${user.username}"?`,
            loading: false,
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, loading: true }));
                setActionLoading(prev => ({ ...prev, toggle: user.id }));
                
                try {
                    const result = await userAPI.toggleActive(user.id, newStatus);
                    if (result.status === 'success') {
                        setAlert({ type: 'success', message: result.message });
                        await fetchUsers(page, debouncedSearch, roleFilter);
                    } else {
                        throw new Error(result.message);
                    }
                } catch (err) {
                    setAlert({ type: 'error', message: err.message });
                } finally {
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    setActionLoading(prev => ({ ...prev, toggle: null }));
                }
            },
        });
    }, [fetchUsers, page, debouncedSearch, roleFilter]);

    // Delete user with confirmation
    const handleDelete = useCallback((user) => {
        setSelectedUser(user);
        setConfirmModal({
            isOpen: true,
            type: 'danger',
            title: 'Delete User?',
            message: `Are you sure you want to permanently delete user "${user.username}"? This action cannot be undone.`,
            loading: false,
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, loading: true }));
                setActionLoading(prev => ({ ...prev, delete: user.id }));
                
                try {
                    const result = await userAPI.delete(user.id);
                    if (result.status === 'success') {
                        setAlert({ type: 'success', message: result.message });
                        await fetchUsers(page, debouncedSearch, roleFilter);
                    } else {
                        throw new Error(result.message);
                    }
                } catch (err) {
                    setAlert({ type: 'error', message: err.message });
                } finally {
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    setActionLoading(prev => ({ ...prev, delete: null }));
                }
            },
        });
    }, [fetchUsers, page, debouncedSearch, roleFilter]);

    // Open edit modal
    const openEditModal = useCallback((user) => {
        setSelectedUser(user);
        setIsEditModalOpen(true);
    }, []);

    // Open password modal
    const openPasswordModal = useCallback((user) => {
        setSelectedUser(user);
        setIsPasswordModalOpen(true);
    }, []);

    const getRoleBadge = (role) => {
        const classes = {
            admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
            kasir: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
        };
        return classes[role] || classes.kasir;
    };

    const getGenderIcon = (gender) => {
        return gender === 'male' ? 'male' : 'female';
    };

    // Check if any action is loading for a specific user
    const isUserLoading = (userId) => {
        return actionLoading.toggle === userId || actionLoading.delete === userId;
    };

    return (
        <div>
            {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-primary dark:text-white">User Management</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage admin and cashier accounts</p>
                </div>
                <Button
                    onClick={() => setIsAddModalOpen(true)}
                    icon="person_add"
                    loading={isAddModalOpen && loading}
                >
                    Add User
                </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400">search</span>
                    <input
                        type="text"
                        placeholder="Search by username, name, email or phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                    />
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                        >
                            <span className="material-icons-outlined text-[16px]">close</span>
                        </button>
                    )}
                </div>
                
                {/* Role Filter */}
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 text-[18px]">filter_list</span>
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        disabled={loading}
                        className="pl-10 pr-8 py-2.5 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors appearance-none cursor-pointer min-w-[140px] disabled:opacity-50"
                    >
                        <option value="all">All Roles</option>
                        <option value="admin">Admin Only</option>
                        <option value="kasir">Kasir Only</option>
                    </select>
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 text-[18px]">expand_more</span>
                </div>
            </div>

            {/* Table with Loading Overlay */}
            <LoadingOverlay isLoading={loading && users.length === 0} text="Loading users...">
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50/50 dark:bg-gray-800/30">
                                <tr>
                                    <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                                    <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                                    <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Role</th>
                                    <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Status</th>
                                    <th className="px-5 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {loading && users.length === 0 ? (
                                    <TableLoading rows={5} cols={5} />
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-5 py-12 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <span className="material-icons-outlined text-4xl text-gray-300">group_off</span>
                                                <p className="text-sm text-gray-500">
                                                    {debouncedSearch || roleFilter !== 'all' 
                                                        ? 'No users found matching your filters' 
                                                        : 'No users found'}
                                                </p>
                                                {(debouncedSearch || roleFilter !== 'all') && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSearch('');
                                                            setRoleFilter('all');
                                                        }}
                                                    >
                                                        Clear Filters
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user) => (
                                        <tr 
                                            key={user.id} 
                                            className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${isUserLoading(user.id) ? 'opacity-50' : ''}`}
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                        <span className="material-icons-outlined text-primary">
                                                            {getGenderIcon(user.gender)}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                                                        <p className="text-xs text-gray-500">@{user.username}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                                    <p>{user.email}</p>
                                                    <p className="text-xs text-gray-400">{user.phone_number}</p>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getRoleBadge(user.role)}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <button
                                                    onClick={() => handleToggleActive(user)}
                                                    disabled={actionLoading.toggle === user.id}
                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed ${
                                                        user.active ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
                                                    }`}
                                                >
                                                    {actionLoading.toggle === user.id && (
                                                        <span className="absolute inset-0 flex items-center justify-center">
                                                            <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                            </svg>
                                                        </span>
                                                    )}
                                                    <span
                                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                            user.active ? 'translate-x-6' : 'translate-x-1'
                                                        } ${actionLoading.toggle === user.id ? 'opacity-0' : ''}`}
                                                    />
                                                </button>
                                                <span className={`ml-2 text-xs ${user.active ? 'text-green-600' : 'text-gray-400'}`}>
                                                    {actionLoading.toggle === user.id ? 'Updating...' : (user.active ? 'Active' : 'Inactive')}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        onClick={() => openPasswordModal(user)}
                                                        disabled={isUserLoading(user.id)}
                                                        className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors disabled:opacity-50"
                                                        title="Change Password"
                                                    >
                                                        <span className="material-icons-outlined text-[18px]">key</span>
                                                    </button>
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        disabled={isUserLoading(user.id)}
                                                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50"
                                                        title="Edit"
                                                    >
                                                        <span className="material-icons-outlined text-[18px]">edit</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(user)}
                                                        disabled={actionLoading.delete === user.id}
                                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                                                        title="Delete"
                                                    >
                                                        {actionLoading.delete === user.id ? (
                                                            <svg className="animate-spin h-[18px] w-[18px] text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                            </svg>
                                                        ) : (
                                                            <span className="material-icons-outlined text-[18px]">delete</span>
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Component */}
                    <Pagination
                        currentPage={page}
                        totalPages={pages}
                        totalItems={total}
                        limit={limit}
                        onPageChange={handlePageChange}
                    />
                </div>
            </LoadingOverlay>

            {/* Modals */}
            <AddUserModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSuccess={() => fetchUsers(page, debouncedSearch, roleFilter)}
            />
            <EditUserModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={() => fetchUsers(page, debouncedSearch, roleFilter)}
                user={selectedUser}
            />
            <ChangePasswordModal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                onSuccess={() => fetchUsers(page, debouncedSearch, roleFilter)}
                user={selectedUser}
            />
            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => !confirmModal.loading && setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                type={confirmModal.type}
                loading={confirmModal.loading}
            />
        </div>
    );
};

export default Users;
