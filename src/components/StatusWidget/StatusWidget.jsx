import { useState } from 'react';
import {
    Zap,
    ZapOff,
    BatteryCharging,
    Clock,
    ShieldCheck,
    ShieldAlert,
    RefreshCw,
} from 'lucide-react';
import { useStatusPolling } from '../../hooks/useStatusPolling';
import './StatusWidget.css';

function getPowerMeta(power) {
    if (!power) {
        return {
            label: 'Невідомо',
            detail: 'Немає даних',
            tone: 'neutral',
            Icon: ZapOff,
        };
    }

    if (power.source === 'ecoflow') {
        return {
            label: 'EcoFlow',
            detail: 'Резервне живлення',
            tone: 'warn',
            Icon: BatteryCharging,
        };
    }

    if (power.isOnline) {
        return {
            label: 'Мережа',
            detail: 'Живлення стабільне',
            tone: 'ok',
            Icon: Zap,
        };
    }

    return {
        label: 'Немає світла',
        detail: 'Відключення',
        tone: 'danger',
        Icon: ZapOff,
    };
}

function formatTime(date) {
    if (!date) return '—';
    return date.toLocaleTimeString('uk-UA', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function StatusWidget() {
    const { data, loading, error, lastUpdated, refresh } = useStatusPolling(60000);
    const [isSpinning, setIsSpinning] = useState(false);

    const handleRefresh = async () => {
        setIsSpinning(true);
        await refresh();
        setTimeout(() => setIsSpinning(false), 300);
    };

    const powerMeta = getPowerMeta(data?.power);
    const PowerIcon = powerMeta.Icon;

    const isAlertActive = Boolean(data?.alert?.active);
    const scheduleLabel =
        data?.schedule?.nextEvent === 'outage' ? 'Відключення' : 'Увімкнення';

    return (
        <section className="widget-card status-widget">
            <div className="widget-header">
                <div className="status-title-group">
                    <h2 className="widget-title">Стан системи</h2>
                    {data?.isMock && <span className="status-demo-tag">Демо</span>}
                </div>

                <button
                    type="button"
                    className="status-refresh-btn"
                    onClick={handleRefresh}
                    aria-label="Оновити статус"
                    title="Оновити статус"
                >
                    <RefreshCw
                        size={14}
                        strokeWidth={1.75}
                        className={isSpinning || loading ? 'is-spinning' : ''}
                    />
                </button>
            </div>

            {error && !data ? (
                <div className="status-error">
                    <p>{error}</p>
                    <button type="button" className="status-retry-btn" onClick={handleRefresh}>
                        Спробувати ще раз
                    </button>
                </div>
            ) : (
                <div className="status-list">
                    <div className="status-row">
                        <div className="status-row-left">
              <span className={`status-icon status-tone-${powerMeta.tone}`}>
                <PowerIcon size={16} strokeWidth={1.75} />
              </span>
                            <div className="status-text">
                                <span className="status-label">Живлення</span>
                                <span className="status-sub">{powerMeta.detail}</span>
                            </div>
                        </div>
                        <span className={`status-badge status-tone-${powerMeta.tone}`}>
              {loading && !data ? '...' : powerMeta.label}
            </span>
                    </div>

                    <div className="status-row">
                        <div className="status-row-left">
              <span className="status-icon status-tone-neutral">
                <Clock size={16} strokeWidth={1.75} />
              </span>
                            <div className="status-text">
                <span className="status-label">
                  Графік · {data?.schedule?.group || '—'}
                </span>
                                <span className="status-sub">
                  {data?.schedule ? scheduleLabel : 'Завантаження...'}
                </span>
                            </div>
                        </div>
                        <span className="status-value tabular-nums">
              {data?.schedule
                  ? `${data.schedule.nextEventTime} – ${data.schedule.untilTime}`
                  : '—'}
            </span>
                    </div>

                    <div className="status-row">
                        <div className="status-row-left">
              <span
                  className={`status-icon ${
                      isAlertActive ? 'status-tone-danger' : 'status-tone-ok'
                  }`}
              >
                {isAlertActive ? (
                    <ShieldAlert size={16} strokeWidth={1.75} />
                ) : (
                    <ShieldCheck size={16} strokeWidth={1.75} />
                )}
              </span>
                            <div className="status-text">
                                <span className="status-label">Тривога</span>
                                <span className="status-sub">{data?.alert?.region || 'Київ'}</span>
                            </div>
                        </div>
                        <span
                            className={`status-badge ${
                                isAlertActive ? 'status-tone-danger' : 'status-tone-ok'
                            }`}
                        >
              {loading && !data ? '...' : isAlertActive ? 'Тривога' : 'Спокійно'}
            </span>
                    </div>
                </div>
            )}

            <div className="status-footer">
        <span className="status-updated tabular-nums">
          Оновлено о {formatTime(lastUpdated)}
        </span>
            </div>
        </section>
    );
}