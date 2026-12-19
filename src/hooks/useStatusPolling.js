import { useState, useEffect, useCallback } from 'react';
import { fetchSystemStatus } from '../services/statusApi';

export function useStatusPolling(intervalMs = 60000) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);

    const refresh = useCallback(async () => {
        try {
            const result = await fetchSystemStatus();
            setData(result);
            setError(null);
            setLastUpdated(new Date());
        } catch (err) {
            setError(err.message || 'Не вдалося оновити статус');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
        const timer = setInterval(refresh, intervalMs);
        return () => clearInterval(timer);
    }, [refresh, intervalMs]);

    return { data, loading, error, lastUpdated, refresh };
}