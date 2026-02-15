import React, { useState } from 'react';
import Alert from '../Alert';
import Button from '../ui/Button';
import { userAPI } from '../../services/api';

const ChangePasswordModal = ({ isOpen, onClose, onSuccess, user }) => {
    const [formData, setFormData] = useState({
        new_password: '',
        confirm_password: '',
    });
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert(null);

        // Validate passwords match
        if (formData.new_password !== formData.confirm_password) {
            setAlert({ type: 'error', message: 'Passwords do not match' });
            setLoading(false);
            return;
        }

        if (formData.new_password.length < 6) {
            setAlert({ type: 'error', message: 'Password must be at least 6 characters' });
            setLoading(false);
            return;
        }

        try {
            const result = await userAPI.updatePassword(user.id, formData.new_password);

            if (result.status !== 'success') {
                throw new Error(result.message || 'Failed to update password');
            }

            setAlert({ type: 'success', message: result.message || 'Password updated successfully!' });
            setFormData({ new_password: '', confirm_password: '' });
            
            setTimeout(() => {
                onSuccess();
                onClose();
            }, 1000);
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormData({ new_password: '', confirm_password: '' });
        setAlert(null);
        onClose();
    };

    if (!isOpen || !user) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
            
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-xl w-full max-w-sm animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
                    <div>
                        <h2 className="text-lg font-semibold text-primary dark:text-white">Change Password</h2>
                        <p className="text-sm text-gray-500">for {user.username}</p>
                    </div>
                    <button 
                        onClick={handleClose}
                        className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        <span className="material-icons-outlined">close</span>
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            New Password <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="password"
                            name="new_password"
                            value={formData.new_password}
                            onChange={handleChange}
                            required
                            minLength={6}
                            className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                            placeholder="Enter new password"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Confirm Password <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="password"
                            name="confirm_password"
                            value={formData.confirm_password}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                            placeholder="Confirm new password"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleClose}
                            disabled={loading}
                            fullWidth
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            loading={loading}
                            disabled={loading}
                            fullWidth
                        >
                            Update Password
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChangePasswordModal;
