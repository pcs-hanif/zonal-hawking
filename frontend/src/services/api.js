const API_URL = 'http://localhost:8080/api';

// Token refresh state
let isRefreshing = false;
let refreshSubscribers = [];

// Subscribe to token refresh
const subscribeTokenRefresh = (callback) => {
    refreshSubscribers.push(callback);
};

// Notify all subscribers with new token
const onTokenRefreshed = (newToken) => {
    refreshSubscribers.forEach((callback) => callback(newToken));
    refreshSubscribers = [];
};

// Refresh token function
const refreshAccessToken = async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
        throw new Error('No refresh token');
    }

    const response = await fetch(`${API_URL}/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
    });

    const data = await response.json();
    
    if (data.status !== 'success') {
        throw new Error(data.message || 'Failed to refresh token');
    }

    // Save new tokens
    localStorage.setItem('access_token', data.data.access_token);
    localStorage.setItem('refresh_token', data.data.refresh_token);
    localStorage.setItem('user', JSON.stringify(data.data.user));

    return data.data.access_token;
};

// Logout function
const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
};

// Main fetch with auth and auto-refresh
const fetchWithAuth = async (url, options = {}, retryCount = 0) => {
    const token = localStorage.getItem('access_token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
    };

    try {
        const response = await fetch(url, { ...options, headers });
        const data = await response.json();

        // Token expired
        if (response.status === 401 && data.message?.toLowerCase().includes('expired')) {
            // If already refreshing, wait for it
            if (isRefreshing) {
                return new Promise((resolve) => {
                    subscribeTokenRefresh((newToken) => {
                        resolve(fetchWithAuth(url, {
                            ...options,
                            headers: { ...options.headers, 'Authorization': `Bearer ${newToken}` },
                        }));
                    });
                });
            }

            // Start refreshing
            isRefreshing = true;

            try {
                const newToken = await refreshAccessToken();
                isRefreshing = false;
                onTokenRefreshed(newToken);

                // Retry the original request with new token
                return fetchWithAuth(url, options, retryCount + 1);
            } catch (refreshError) {
                isRefreshing = false;
                logout();
                throw new Error('Session expired. Please login again.');
            }
        }

        // Other errors
        if (!response.ok) {
            if (response.status === 401) {
                logout();
                throw new Error('Unauthorized');
            }
            throw new Error(data.message || 'Request failed');
        }

        return data;
    } catch (error) {
        if (error.message === 'Failed to fetch') {
            throw new Error('Network error. Please check your connection.');
        }
        throw error;
    }
};

// User API
export const userAPI = {
    // List users with pagination and search
    list: async (page = 1, limit = 10, search = '', role = 'all') => {
        const query = new URLSearchParams({ page: String(page), limit: String(limit), role });
        if (search) query.append('search', search);
        return fetchWithAuth(`${API_URL}/admin/users?${query}`);
    },

    // Get single user
    get: async (id) => {
        return fetchWithAuth(`${API_URL}/admin/users/${id}`);
    },

    // Create new user
    create: async (data) => {
        return fetchWithAuth(`${API_URL}/admin/users`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    // Update user
    update: async (id, data) => {
        return fetchWithAuth(`${API_URL}/admin/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    // Delete user
    delete: async (id) => {
        return fetchWithAuth(`${API_URL}/admin/users/${id}`, {
            method: 'DELETE',
        });
    },

    // Toggle active status
    toggleActive: async (id, active) => {
        return fetchWithAuth(`${API_URL}/admin/users/${id}/toggle`, {
            method: 'PUT',
            body: JSON.stringify({ active }),
        });
    },

    // Update password
    updatePassword: async (id, newPassword) => {
        return fetchWithAuth(`${API_URL}/admin/users/${id}/password`, {
            method: 'PUT',
            body: JSON.stringify({ new_password: newPassword }),
        });
    },
};

export default fetchWithAuth;
