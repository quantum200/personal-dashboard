import { useState, useEffect } from 'react';
import { Search, Moon, Sun, Contrast } from 'lucide-react';
import { fetchHeaderData } from '../../services/headerApi';
import './Header.css';

function getAqiTone(aqi) {
    if (aqi <= 50) return 'ok';
    if (aqi <= 100) return 'warn';
    return 'danger';
}

function getThemeIcon(theme) {
    if (theme === 'light') return Sun;
    if (theme === 'warm') return Contrast;
    return Moon;
}

export function Header({ theme, onCycleTheme }) {
    const [now, setNow] = useState(() => new Date());
    const [query, setQuery] = useState('');
    const [meta, setMeta] = useState({ temp: null, aqi: null, usd: null, eur: null });

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let active = true;

        const loadMeta = async () => {
            try {
                const data = await fetchHeaderData();
                if (active) setMeta(data);
            } catch {
                return;
            }
        };

        loadMeta();
        const interval = setInterval(loadMeta, 30 * 60 * 1000);

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, []);

    const timeString = now.toLocaleTimeString('uk-UA', {
        hour: '2-digit',
        minute: '2-digit',
    });

    const dateString = now.toLocaleDateString('uk-UA', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = query.trim();
        if (!trimmed) return;
        window.location.href = `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
    };

    const ThemeIcon = getThemeIcon(theme);
    const formattedTemp =
        meta.temp !== null ? `${meta.temp > 0 ? '+' : ''}${meta.temp}°` : null;

    return (
        <header className="dashboard-header">
            <div className="header-datetime">
                <time className="header-time tabular-nums">{timeString}</time>
                <div className="header-subrow">
                    <p className="header-date">{dateString}</p>

                    {(formattedTemp || meta.aqi !== null || meta.usd || meta.eur) && (
                        <div className="header-meta tabular-nums">
                            {formattedTemp && (
                                <span className="header-meta-item">Київ {formattedTemp}</span>
                            )}
                            {meta.aqi !== null && (
                                <span className="header-meta-item">
                  AQI{' '}
                                    <span className={`header-aqi header-aqi-${getAqiTone(meta.aqi)}`}>
                    {meta.aqi}
                  </span>
                </span>
                            )}
                            {meta.usd && (
                                <span className="header-meta-item">USD {meta.usd}</span>
                            )}
                            {meta.eur && (
                                <span className="header-meta-item">EUR {meta.eur}</span>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="header-actions">
                <form className="header-search" onSubmit={handleSubmit}>
                    <Search className="header-search-icon" size={16} strokeWidth={1.75} />
                    <input
                        type="text"
                        className="header-search-input"
                        placeholder="Пошук у Google..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-label="Пошук у Google"
                    />
                </form>

                <button
                    type="button"
                    className="header-theme-btn"
                    onClick={onCycleTheme}
                    aria-label="Змінити тему"
                    title="Змінити тему"
                >
                    <ThemeIcon size={16} strokeWidth={1.75} />
                </button>
            </div>
        </header>
    );
}