const API_URL = import.meta.env.VITE_API_URL;

const MOCK_STATUS = {
    power: {
        source: 'grid',
        isOnline: true,
        since: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    schedule: {
        group: '46.1',
        nextEvent: 'outage',
        nextEventTime: '22:00',
        untilTime: '01:30',
    },
    alert: {
        active: false,
        region: 'Київ',
        updatedAt: new Date().toISOString(),
    },
};

export async function fetchSystemStatus() {
    if (!API_URL) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        return {
            ...MOCK_STATUS,
            isMock: true,
        };
    }

    const response = await fetch(`${API_URL}/api/status`);

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return {
        ...data,
        isMock: false,
    };
}