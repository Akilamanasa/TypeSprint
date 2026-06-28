(function () {
    const KEY = "typesprint.state.v2";

    const ACHIEVEMENTS = [
        { id: "first-test", label: "First Test" },
        { id: "25-wpm", label: "25 WPM" },
        { id: "50-wpm", label: "50 WPM" },
        { id: "75-wpm", label: "75 WPM" },
        { id: "perfect-accuracy", label: "100% Accuracy" },
        { id: "7-day-streak", label: "7 Day Streak" },
        { id: "30-day-streak", label: "30 Day Streak" }
    ];

    const defaults = {
        streak: {
            count: 0,
            freezes: 1,
            lastCompletedDate: null
        },
        personalBest: {
            wpm: 0,
            accuracy: 0
        },
        history: [],
        achievements: [],
        preferences: {
            theme: "dark",
            soundEnabled: false,
            difficulty: "medium",
            duration: 60
        }
    };

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function normalizeState(state) {
        return {
            ...clone(defaults),
            ...state,
            streak: { ...defaults.streak, ...(state && state.streak) },
            personalBest: { ...defaults.personalBest, ...(state && state.personalBest) },
            preferences: { ...defaults.preferences, ...(state && state.preferences) },
            history: Array.isArray(state && state.history) ? state.history.slice(0, 50) : [],
            achievements: Array.isArray(state && state.achievements) ? state.achievements : []
        };
    }

    function getState() {
        try {
            const raw = localStorage.getItem(KEY);
            return normalizeState(raw ? JSON.parse(raw) : defaults);
        } catch (error) {
            console.warn("TypeSprint storage was reset because saved data was invalid.", error);
            return clone(defaults);
        }
    }

    function setState(nextState) {
        const state = normalizeState(nextState);
        localStorage.setItem(KEY, JSON.stringify(state));
        return state;
    }

    function updateState(mutator) {
        const draft = getState();
        mutator(draft);
        return setState(draft);
    }

    function savePreference(name, value) {
        return updateState((state) => {
            state.preferences[name] = value;
        });
    }

    function addHistory(result) {
        return updateState((state) => {
            state.history.unshift(result);
            state.history = state.history.slice(0, 50);
        });
    }

    window.TypeSprint = window.TypeSprint || {};
    window.TypeSprint.Storage = {
        ACHIEVEMENTS,
        getState,
        setState,
        updateState,
        savePreference,
        addHistory
    };
})();
