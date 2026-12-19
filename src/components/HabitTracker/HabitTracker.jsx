import { useState } from 'react';
import { Check, Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import './HabitTracker.css';

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

const DEFAULT_HABITS = [
    { id: 'habit-1', name: 'Код' },
    { id: 'habit-2', name: 'Англійська' },
    { id: 'habit-3', name: 'Спорт' },
    { id: 'habit-4', name: 'Навчання' },
];

function formatDateKey(year, month, day) {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
}

function getTodayKey() {
    const now = new Date();
    return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

function getHeatLevel(completedCount, totalCount) {
    if (completedCount <= 0 || totalCount <= 0) return 0;
    const ratio = completedCount / totalCount;
    if (ratio <= 0.25) return 1;
    if (ratio <= 0.5) return 2;
    if (ratio < 1) return 3;
    return 4;
}

function formatSelectedLabel(dateKey, todayKey) {
    if (dateKey === todayKey) return 'Сьогодні';
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('uk-UA', {
        day: 'numeric',
        month: 'long',
    });
}

export function HabitTracker() {
    const todayKey = getTodayKey();
    const now = new Date();

    const [habits, setHabits] = useLocalStorage(
        'dashboard_habits_list',
        DEFAULT_HABITS
    );
    const [history, setHistory] = useLocalStorage('dashboard_habits_history', {});
    const [viewMonth, setViewMonth] = useState({
        year: now.getFullYear(),
        month: now.getMonth(),
    });
    const [selectedKey, setSelectedKey] = useState(todayKey);
    const [newHabit, setNewHabit] = useState('');

    const activeHabitIds = new Set(habits.map((h) => h.id));

    const getCompletedForDay = (key) => {
        const ids = history[key] || [];
        return ids.filter((id) => activeHabitIds.has(id));
    };

    const selectedCompleted = getCompletedForDay(selectedKey);

    const handleToggleHabit = (habitId) => {
        setHistory((prev) => {
            const current = prev[selectedKey] || [];
            const exists = current.includes(habitId);
            const next = exists
                ? current.filter((id) => id !== habitId)
                : [...current, habitId];

            return {
                ...prev,
                [selectedKey]: next,
            };
        });
    };

    const handleAddHabit = (e) => {
        e.preventDefault();
        const trimmed = newHabit.trim();
        if (!trimmed) return;

        setHabits((prev) => [
            ...prev,
            {
                id: `habit-${Date.now()}`,
                name: trimmed,
            },
        ]);
        setNewHabit('');
    };

    const handleDeleteHabit = (habitId) => {
        setHabits((prev) => prev.filter((item) => item.id !== habitId));
    };

    const handleShiftMonth = (delta) => {
        setViewMonth((prev) => {
            const shifted = new Date(prev.year, prev.month + delta, 1);
            return {
                year: shifted.getFullYear(),
                month: shifted.getMonth(),
            };
        });
    };

    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();
    const firstDayOfWeek = new Date(viewMonth.year, viewMonth.month, 1).getDay();
    const leadingEmpty = (firstDayOfWeek + 6) % 7;

    const monthTitle = new Date(
        viewMonth.year,
        viewMonth.month,
        1
    ).toLocaleDateString('uk-UA', {
        month: 'long',
        year: 'numeric',
    });

    const isCurrentMonth =
        viewMonth.year === now.getFullYear() && viewMonth.month === now.getMonth();

    let activeDaysInMonth = 0;
    const calendarCells = [];

    for (let i = 0; i < leadingEmpty; i += 1) {
        calendarCells.push({ type: 'empty', key: `empty-${i}` });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
        const key = formatDateKey(viewMonth.year, viewMonth.month, day);
        const completed = getCompletedForDay(key).length;
        if (completed > 0) activeDaysInMonth += 1;

        calendarCells.push({
            type: 'day',
            key,
            day,
            completed,
            level: getHeatLevel(completed, habits.length),
            isToday: key === todayKey,
            isSelected: key === selectedKey,
            isFuture: key > todayKey,
        });
    }

    return (
        <section className="widget-card habit-tracker-widget">
            <div className="widget-header">
                <div className="habit-heading">
                    <h2 className="widget-title">Звички</h2>
                    <span className="habit-month-summary tabular-nums">
            {activeDaysInMonth}/{daysInMonth} днів
          </span>
                </div>

                <div className="habit-month-nav">
                    <button
                        type="button"
                        className="habit-nav-btn"
                        onClick={() => handleShiftMonth(-1)}
                        aria-label="Попередній місяць"
                    >
                        <ChevronLeft size={15} strokeWidth={1.75} />
                    </button>
                    <span className="habit-month-label">{monthTitle}</span>
                    <button
                        type="button"
                        className="habit-nav-btn"
                        onClick={() => handleShiftMonth(1)}
                        disabled={isCurrentMonth}
                        aria-label="Наступний місяць"
                    >
                        <ChevronRight size={15} strokeWidth={1.75} />
                    </button>
                </div>
            </div>

            <div className="habit-content">
                <div className="habit-checklist-panel">
                    <div className="habit-day-header">
            <span className="habit-day-title">
              {formatSelectedLabel(selectedKey, todayKey)}
            </span>
                        <span className="habit-day-count tabular-nums">
              {selectedCompleted.length}/{habits.length}
            </span>
                    </div>

                    {habits.length === 0 ? (
                        <p className="habit-empty">Додайте першу звичку нижче</p>
                    ) : (
                        <ul className="habit-list">
                            {habits.map((habit) => {
                                const isDone = selectedCompleted.includes(habit.id);
                                return (
                                    <li
                                        key={habit.id}
                                        className={`habit-item ${isDone ? 'is-done' : ''}`}
                                    >
                                        <button
                                            type="button"
                                            className="habit-toggle"
                                            onClick={() => handleToggleHabit(habit.id)}
                                        >
                      <span className="habit-checkbox">
                        {isDone && <Check size={12} strokeWidth={2.5} />}
                      </span>
                                            <span className="habit-name">{habit.name}</span>
                                        </button>

                                        <button
                                            type="button"
                                            className="habit-delete"
                                            onClick={() => handleDeleteHabit(habit.id)}
                                            aria-label={`Видалити ${habit.name}`}
                                        >
                                            <X size={14} strokeWidth={1.75} />
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <form className="habit-form" onSubmit={handleAddHabit}>
                        <input
                            type="text"
                            className="habit-input"
                            placeholder="Нова звичка..."
                            value={newHabit}
                            onChange={(e) => setNewHabit(e.target.value)}
                            maxLength={40}
                            aria-label="Нова звичка"
                        />
                        <button
                            type="submit"
                            className="habit-add-btn"
                            disabled={!newHabit.trim()}
                            aria-label="Додати звичку"
                        >
                            <Plus size={15} strokeWidth={2} />
                        </button>
                    </form>
                </div>

                <div className="habit-calendar-panel">
                    <div className="habit-weekdays">
                        {WEEKDAYS.map((day) => (
                            <span key={day} className="habit-weekday">
                {day}
              </span>
                        ))}
                    </div>

                    <div className="habit-grid">
                        {calendarCells.map((cell) => {
                            if (cell.type === 'empty') {
                                return <span key={cell.key} className="habit-cell-empty" />;
                            }

                            return (
                                <button
                                    key={cell.key}
                                    type="button"
                                    disabled={cell.isFuture}
                                    onClick={() => setSelectedKey(cell.key)}
                                    className={`habit-cell heat-${cell.level} ${
                                        cell.isToday ? 'is-today' : ''
                                    } ${cell.isSelected ? 'is-selected' : ''}`}
                                    title={`${cell.key}: ${cell.completed}/${habits.length}`}
                                >
                                    <span className="tabular-nums">{cell.day}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="habit-legend">
                        <span className="habit-legend-text">Менше</span>
                        <div className="habit-legend-scale">
                            {[0, 1, 2, 3, 4].map((level) => (
                                <span key={level} className={`habit-legend-dot heat-${level}`} />
                            ))}
                        </div>
                        <span className="habit-legend-text">Більше</span>
                    </div>
                </div>
            </div>
        </section>
    );
}