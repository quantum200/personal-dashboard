import { useState, useEffect } from 'react';
import { Header } from './components/Header/Header';
import { StatusWidget } from './components/StatusWidget/StatusWidget';
import { Pomodoro } from './components/Pomodoro/Pomodoro';
import { FocusTasks } from './components/FocusTasks/FocusTasks';
import { QuickNotes } from './components/QuickNotes/QuickNotes';
import { HabitTracker } from './components/HabitTracker/HabitTracker';
import { useLocalStorage } from './hooks/useLocalStorage';
import './App.css';

const THEMES = ['dark', 'warm', 'light'];

export default function App() {
  const [deepWork, setDeepWork] = useState(false);
  const [theme, setTheme] = useLocalStorage('dashboard_theme', 'dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);

  const handleToggleDeepWork = () => {
    setDeepWork((prev) => !prev);
  };

  const handleCycleTheme = () => {
    setTheme((prev) => {
      const idx = THEMES.indexOf(prev);
      return THEMES[(idx + 1) % THEMES.length];
    });
  };

  return (
      <div className={`dashboard ${deepWork ? 'deep-work' : ''}`}>
        {!deepWork && (
            <Header theme={theme} onCycleTheme={handleCycleTheme} />
        )}

        <main className="dashboard-grid">
          {!deepWork && <StatusWidget />}
          <Pomodoro
              deepWork={deepWork}
              onToggleDeepWork={handleToggleDeepWork}
          />
          <FocusTasks />
          {!deepWork && <QuickNotes />}
          {!deepWork && (
              <div className="dashboard-full-width">
                <HabitTracker />
              </div>
          )}
        </main>
      </div>
  );
}