import { useState, useEffect } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import './FocusTasks.css';

function getTodayKey() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function FocusTasks() {
    const [store, setStore] = useLocalStorage('dashboard_focus_tasks_daily', {
        date: getTodayKey(),
        items: [],
    });
    const [input, setInput] = useState('');

    useEffect(() => {
        const checkDateReset = () => {
            const today = getTodayKey();
            setStore((prev) => {
                if (prev.date !== today) {
                    return { date: today, items: [] };
                }
                return prev;
            });
        };

        checkDateReset();
        const timer = setInterval(checkDateReset, 60000);
        return () => clearInterval(timer);
    }, [setStore]);

    const tasks = store.items || [];

    const handleAdd = (e) => {
        e.preventDefault();
        const trimmed = input.trim();
        if (!trimmed) return;

        setStore((prev) => ({
            date: getTodayKey(),
            items: [
                ...prev.items,
                {
                    id: Date.now(),
                    text: trimmed,
                    done: false,
                },
            ],
        }));
        setInput('');
    };

    const handleToggle = (id) => {
        setStore((prev) => ({
            ...prev,
            items: prev.items.map((task) =>
                task.id === id ? { ...task, done: !task.done } : task
            ),
        }));
    };

    const handleDelete = (id) => {
        setStore((prev) => ({
            ...prev,
            items: prev.items.filter((task) => task.id !== id),
        }));
    };

    const handleClearCompleted = () => {
        setStore((prev) => ({
            ...prev,
            items: prev.items.filter((task) => !task.done),
        }));
    };

    const completedCount = tasks.filter((task) => task.done).length;

    return (
        <section className="widget-card focus-tasks-widget">
            <div className="widget-header">
                <div className="focus-tasks-heading">
                    <h2 className="widget-title">Фокус дня</h2>
                    {tasks.length > 0 && (
                        <span className="focus-tasks-counter tabular-nums">
              {completedCount}/{tasks.length}
            </span>
                    )}
                </div>

                {completedCount > 0 && (
                    <button
                        type="button"
                        className="focus-tasks-clear"
                        onClick={handleClearCompleted}
                    >
                        Очистити виконані
                    </button>
                )}
            </div>

            <form className="focus-tasks-form" onSubmit={handleAdd}>
                <input
                    type="text"
                    className="focus-tasks-input"
                    placeholder="Додати ціль і натиснути Enter..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    maxLength={140}
                    aria-label="Нова ціль"
                />
                <button
                    type="submit"
                    className="focus-tasks-add-btn"
                    disabled={!input.trim()}
                    aria-label="Додати ціль"
                >
                    <Plus size={16} strokeWidth={2} />
                </button>
            </form>

            {tasks.length === 0 ? (
                <p className="focus-tasks-empty">
                    Список порожній. Цілі автоматично оновлюються о 00:00.
                </p>
            ) : (
                <ul className="focus-tasks-list">
                    {tasks.map((task) => (
                        <li
                            key={task.id}
                            className={`focus-task-item ${task.done ? 'is-done' : ''}`}
                        >
                            <button
                                type="button"
                                className="focus-task-toggle"
                                onClick={() => handleToggle(task.id)}
                                aria-label={
                                    task.done ? 'Позначити як невиконану' : 'Позначити як виконану'
                                }
                            >
                <span className="focus-task-checkbox">
                  {task.done && <Check size={12} strokeWidth={2.5} />}
                </span>
                                <span className="focus-task-text">{task.text}</span>
                            </button>

                            <button
                                type="button"
                                className="focus-task-delete"
                                onClick={() => handleDelete(task.id)}
                                aria-label="Видалити ціль"
                            >
                                <X size={14} strokeWidth={1.75} />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}