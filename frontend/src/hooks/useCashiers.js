import { useState, useEffect, useCallback } from 'react';
import { cashierAPI } from '../services/api';

export const useCashiers = (initialPage = 1, initialLimit = 10) => {
    const [cashiers, setCashiers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({
        page: initialPage,
        limit: initialLimit,
        total: 0,
        pages: 0,
    });
    const [search, setSearch] = useState('');

    const fetchCashiers = useCallback(async (page = pagination.page, searchTerm = search) => {
        setLoading(true);
        setError(null);
        try {
            const response = await cashierAPI.list(page, pagination.limit, searchTerm);
            setCashiers(response.cashiers);
            setPagination({
                page: response.page,
                limit: response.limit,
                total: response.total,
                pages: response.pages,
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, search]);

    useEffect(() => {
        fetchCashiers();
    }, [fetchCashiers]);

    const handleSearch = (searchTerm) => {
        setSearch(searchTerm);
        fetchCashiers(1, searchTerm);
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.pages) {
            fetchCashiers(newPage);
        }
    };

    const refresh = () => {
        fetchCashiers(pagination.page);
    };

    return {
        cashiers,
        loading,
        error,
        pagination,
        search,
        handleSearch,
        handlePageChange,
        refresh,
    };
};
