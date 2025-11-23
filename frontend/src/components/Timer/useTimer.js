import { useState, useEffect, useCallback } from 'react';

const DEFAULT_MODES = {
    WORK: { id: 'work', label: 'Work', minutes: 25 },
    SHORT_BREAK: { id: 'short', label: 'Short Break', minutes: 5 },
    LONG_BREAK: { id: 'long', label: 'Long Break', minutes: 15 },
};

const useTimer = () => {
    // Load modes
    const [modes, setModes] = useState(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('focusflow_timer_modes');
            if (saved) return JSON.parse(saved);
        }
        return DEFAULT_MODES;
    });

    // Load long break interval
    const [longBreakInterval, setLongBreakInterval] = useState(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('focusflow_long_break_interval');
            if (saved) return parseInt(saved, 10);
        }
        return 4; // Default
    });

    const [mode, setMode] = useState('WORK');
    const [timeLeft, setTimeLeft] = useState(modes.WORK.minutes * 60);
    const [isActive, setIsActive] = useState(false);
    const [totalTime, setTotalTime] = useState(modes.WORK.minutes * 60);
    const [sessionsCompleted, setSessionsCompleted] = useState(0);

    // Persist settings
    useEffect(() => {
        localStorage.setItem('focusflow_timer_modes', JSON.stringify(modes));
    }, [modes]);

    useEffect(() => {
        localStorage.setItem('focusflow_long_break_interval', longBreakInterval.toString());
    }, [longBreakInterval]);

    const switchMode = useCallback((newModeKey) => {
        setMode(newModeKey);
        const newTime = modes[newModeKey].minutes * 60;
        setTimeLeft(newTime);
        setTotalTime(newTime);
        setIsActive(false);
    }, [modes]);

    const updateModeDuration = (modeKey, minutes) => {
        setModes((prev) => ({
            ...prev,
            [modeKey]: { ...prev[modeKey], minutes: parseInt(minutes, 10) || 1 }
        }));

        if (mode === modeKey) {
            const newTime = (parseInt(minutes, 10) || 1) * 60;
            setTimeLeft(newTime);
            setTotalTime(newTime);
            setIsActive(false);
        }
    };

    const toggleTimer = () => setIsActive(!isActive);

    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(modes[mode].minutes * 60);
    };

    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);

            // Auto-switch logic
            if (mode === 'WORK') {
                const newSessions = sessionsCompleted + 1;
                setSessionsCompleted(newSessions);

                if (newSessions % longBreakInterval === 0) {
                    switchMode('LONG_BREAK');
                } else {
                    switchMode('SHORT_BREAK');
                }
            } else {
                // Break finished, back to work
                switchMode('WORK');
            }
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft, mode, switchMode, sessionsCompleted, longBreakInterval]);

    return {
        timeLeft,
        totalTime,
        isActive,
        mode,
        MODES: modes,
        sessionsCompleted,
        longBreakInterval,
        setLongBreakInterval,
        switchMode,
        toggleTimer,
        resetTimer,
        updateModeDuration
    };
};

export default useTimer;
