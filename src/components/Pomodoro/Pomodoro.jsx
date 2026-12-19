import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Minus, Plus } from 'lucide-react';
import './Pomodoro.css';

const PRESETS = {
    focus: [15, 25, 45, 60],
    break: [5, 10, 15],
};

const DEFAULT_MINUTES = {
    focus: 25,
    break: 5,
};

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function playFinishSound() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        [523.25, 659.25].forEach((freq, index) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + index * 0.16);
            gain.gain.setValueAtTime(0.0001, now + index * 0.16);
            gain.gain.exponentialRampToValueAtTime(0.12, now + index * 0.16 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.16 + 0.35);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + index * 0.16);
            osc.stop(now + index * 0.16 + 0.36);
        });
    } catch {
        return;
    }
}

export function Pomodoro({ deepWork, onToggleDeepWork }) {
    const [mode, setMode] = useState('focus');
    const [minutesByMode, setMinutesByMode] = useState(DEFAULT_MINUTES);
    const [secondsLeft, setSecondsLeft] = useState(DEFAULT_MINUTES.focus * 60);
    const [isRunning, setIsRunning] = useState(false);
    const finishedRef = useRef(false);

    useEffect(() => {
        if (!isRunning) return;

        const timer = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    setIsRunning(false);
                    if (!finishedRef.current) {
                        finishedRef.current = true;
                        playFinishSound();
                    }
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isRunning]);

    const currentMinutes = minutesByMode[mode];
    const totalDuration = currentMinutes * 60;
    const progressPercent =
        totalDuration > 0 ? ((totalDuration - secondsLeft) / totalDuration) * 100 : 0;

    const setDuration = (nextMinutes) => {
        const clamped = Math.max(1, Math.min(120, nextMinutes));
        setMinutesByMode((prev) => ({ ...prev, [mode]: clamped }));
        setSecondsLeft(clamped * 60);
        setIsRunning(false);
        finishedRef.current = false;
    };

    const handleModeChange = (nextMode) => {
        setMode(nextMode);
        setSecondsLeft(minutesByMode[nextMode] * 60);
        setIsRunning(false);
        finishedRef.current = false;
    };

    const handleToggleRun = () => {
        if (secondsLeft === 0) {
            setSecondsLeft(totalDuration);
        }
        finishedRef.current = false;
        setIsRunning((prev) => !prev);
    };

    const handleReset = () => {
        setIsRunning(false);
        setSecondsLeft(totalDuration);
        finishedRef.current = false;
    };

    return (
        <section className="widget-card pomodoro-widget">
            <div className="widget-header">
                <h2 className="widget-title">Таймер</h2>
                <button
                    type="button"
                    className={`pomodoro-deep-btn ${deepWork ? 'is-active' : ''}`}
                    onClick={onToggleDeepWork}
                    aria-label="Перемкнути режим Deep Work"
                >
                    {deepWork ? (
                        <Minimize2 size={14} strokeWidth={1.75} />
                    ) : (
                        <Maximize2 size={14} strokeWidth={1.75} />
                    )}
                    <span>Deep Work</span>
                </button>
            </div>

            <div className="pomodoro-modes">
                <button
                    type="button"
                    className={`pomodoro-mode-btn ${mode === 'focus' ? 'is-active' : ''}`}
                    onClick={() => handleModeChange('focus')}
                >
                    Фокус
                </button>
                <button
                    type="button"
                    className={`pomodoro-mode-btn ${mode === 'break' ? 'is-active' : ''}`}
                    onClick={() => handleModeChange('break')}
                >
                    Перерва
                </button>
            </div>

            <div className="pomodoro-display-wrap">
                <div className="pomodoro-time-row">
                    <button
                        type="button"
                        className="pomodoro-step-btn"
                        onClick={() => setDuration(currentMinutes - 5)}
                        disabled={isRunning || currentMinutes <= 5}
                        aria-label="Зменшити на 5 хвилин"
                        title="-5 хв"
                    >
                        <Minus size={15} strokeWidth={1.75} />
                    </button>

                    <div className="pomodoro-time tabular-nums">{formatTime(secondsLeft)}</div>

                    <button
                        type="button"
                        className="pomodoro-step-btn"
                        onClick={() => setDuration(currentMinutes + 5)}
                        disabled={isRunning || currentMinutes >= 120}
                        aria-label="Збільшити на 5 хвилин"
                        title="+5 хв"
                    >
                        <Plus size={15} strokeWidth={1.75} />
                    </button>
                </div>

                <div className="pomodoro-presets">
                    {PRESETS[mode].map((preset) => (
                        <button
                            key={preset}
                            type="button"
                            className={`pomodoro-preset-btn tabular-nums ${
                                currentMinutes === preset ? 'is-active' : ''
                            }`}
                            onClick={() => setDuration(preset)}
                            disabled={isRunning}
                        >
                            {preset} хв
                        </button>
                    ))}
                </div>

                <div className="pomodoro-progress-track">
                    <div
                        className="pomodoro-progress-fill"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            </div>

            <div className="pomodoro-controls">
                <button
                    type="button"
                    className="pomodoro-primary-btn"
                    onClick={handleToggleRun}
                >
                    {isRunning ? (
                        <>
                            <Pause size={16} strokeWidth={2} />
                            <span>Пауза</span>
                        </>
                    ) : (
                        <>
                            <Play size={16} strokeWidth={2} />
                            <span>Старт</span>
                        </>
                    )}
                </button>

                <button
                    type="button"
                    className="pomodoro-reset-btn"
                    onClick={handleReset}
                    aria-label="Скинути таймер"
                    title="Скинути"
                >
                    <RotateCcw size={16} strokeWidth={1.75} />
                </button>
            </div>
        </section>
    );
}