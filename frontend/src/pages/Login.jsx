import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';

const Login = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState(null);

    // Check if already logged in
    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            navigate('/admin/dashboard');
        }
    }, [navigate]);

    const showAlert = (type, message) => {
        setAlert({ type, message });
        setTimeout(() => setAlert(null), 3000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setAlert(null);
        setLoading(true);

        if (!username) {
            showAlert('error', 'Username is required');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('http://localhost:8080/api/admin/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            });

            const result = await response.json();

            // Check status from response body (new format)
            if (result.status === 'error') {
                throw new Error(result.message || 'Login failed');
            }

            // Extract data from new response structure
            const { access_token, refresh_token, user } = result.data || {};

            if (!access_token || !user) {
                throw new Error('Invalid response from server');
            }

            // Save tokens and user data
            localStorage.setItem('access_token', access_token);
            localStorage.setItem('refresh_token', refresh_token);
            localStorage.setItem('user', JSON.stringify(user));

            showAlert('success', result.message || `Login successful! Welcome ${user.username}`);
            
            // Redirect to dashboard after short delay
            setTimeout(() => {
                navigate('/admin/dashboard');
            }, 500);
            
        } catch (err) {
            showAlert('error', err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-background-light dark:bg-background-dark font-display text-gray-800 dark:text-gray-100 antialiased h-screen w-full flex flex-col items-center justify-center selection:bg-primary/20 selection:text-primary overflow-hidden">
            {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
            
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-30">
                <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-primary/10 to-transparent blur-3xl"></div>
                <div className="absolute top-[40%] -left-[10%] w-[40%] h-[40%] rounded-full bg-gradient-to-tr from-primary/5 to-transparent blur-3xl"></div>
            </div>
            <main className="w-full max-w-sm mx-auto relative z-10 p-4 flex flex-col justify-center flex-grow">
                <div className="w-full">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-4">
                            <span className="material-icons-outlined text-2xl">point_of_sale</span>
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">VCH POS</h1>
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Manage your sales with clarity.</p>
                    </div>
                    <div className="bg-surface-light dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-lg p-6 sm:p-8 shadow-sm">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="mb-6">
                                <h2 className="text-lg font-medium text-gray-900 dark:text-white">Sign in</h2>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Enter your credentials to access the admin panel.</p>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wide" htmlFor="username">Username</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <i className="fa-solid fa-user text-gray-400 text-sm"></i>
                                    </div>
                                    <input
                                        className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:ring-0 sm:text-sm bg-transparent transition-colors duration-200 ${alert?.type === 'error' ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'}`}
                                        id="username"
                                        name="username"
                                        placeholder="Enter your username"
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wide" htmlFor="password">Password</label>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="material-icons-outlined text-gray-400 text-lg">lock</span>
                                    </div>
                                    <input
                                        className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:ring-0 sm:text-sm bg-transparent transition-colors duration-200"
                                        id="password"
                                        name="password"
                                        placeholder="••••••••"
                                        required
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <a className="text-xs font-medium text-primary hover:text-primary-dark transition-colors" href="#">Forgot password?</a>
                                </div>
                            </div>
                            <div>
                                <button className="group relative w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200" type="submit" disabled={loading}>
                                    {loading ? 'Signing in...' : 'Sign In'}
                                    <span className="absolute right-4 inset-y-0 flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                        <span className="material-icons-outlined text-sm">arrow_forward</span>
                                    </span>
                                </button>
                            </div>
                        </form>
                        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                            <p className="text-center text-xs text-gray-500 dark:text-gray-400">
                                Don&apos;t have an account?
                                <a className="font-medium text-primary hover:text-primary-dark ml-1" href="#">Contact Support</a>
                            </p>
                        </div>
                    </div>
                    <div className="mt-8 text-center">
                        <p className="text-xs text-gray-400 dark:text-gray-600">
                            © 2023 VCH POS Systems.
                        </p>
                        <div className="mt-2 flex justify-center space-x-4">
                            <a className="text-xs text-gray-400 hover:text-primary transition-colors" href="#">Privacy</a>
                            <span className="text-gray-300">|</span>
                            <a className="text-xs text-gray-400 hover:text-primary transition-colors" href="#">Terms</a>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Login;
