import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import './QuickNotes.css';

const TABS = [
    { id: 'draft', label: 'Чернетка', placeholder: 'Швидкі думки та нотатки...' },
    { id: 'study', label: 'Навчання', placeholder: 'Конспекти, теми, питання...' },
    { id: 'links', label: 'Посилання', placeholder: 'Корисні ресурси та URL...' },
];

const INITIAL_NOTES = {
    draft: '',
    study: '',
    links: '',
};

export function QuickNotes() {
    const [activeTab, setActiveTab] = useState('draft');
    const [notesByTab, setNotesByTab] = useLocalStorage(
        'dashboard_quick_notes_tabs',
        INITIAL_NOTES
    );

    const currentTab = TABS.find((tab) => tab.id === activeTab) || TABS[0];
    const currentText = notesByTab[activeTab] || '';

    const handleChange = (e) => {
        const nextValue = e.target.value;
        setNotesByTab((prev) => ({
            ...prev,
            [activeTab]: nextValue,
        }));
    };

    const handleClear = () => {
        setNotesByTab((prev) => ({
            ...prev,
            [activeTab]: '',
        }));
    };

    return (
        <section className="widget-card quick-notes-widget">
            <div className="widget-header">
                <h2 className="widget-title">Нотатки</h2>
                {currentText.length > 0 && (
                    <button
                        type="button"
                        className="notes-clear-btn"
                        onClick={handleClear}
                        aria-label="Очистити поточну вкладку"
                        title="Очистити"
                    >
                        <Trash2 size={14} strokeWidth={1.75} />
                    </button>
                )}
            </div>

            <div className="notes-tabs" role="tablist">
                {TABS.map((tab) => {
                    const hasContent = Boolean(notesByTab[tab.id]?.trim());
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            className={`notes-tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <span>{tab.label}</span>
                            {hasContent && <span className="notes-tab-dot" />}
                        </button>
                    );
                })}
            </div>

            <textarea
                className="notes-textarea"
                placeholder={currentTab.placeholder}
                value={currentText}
                onChange={handleChange}
                aria-label={currentTab.label}
            />

            <div className="notes-footer">
        <span className="notes-meta tabular-nums">
          {currentText.length} символів
        </span>
            </div>
        </section>
    );
}