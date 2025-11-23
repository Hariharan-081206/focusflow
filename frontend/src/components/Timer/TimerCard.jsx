import React, { useState } from 'react';
import useTimer from './useTimer';
import Button from '../UI/Button';

const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const CircularProgress = ({ size, strokeWidth, percentage, children }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="transform -rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    className="text-slate-100 dark:text-slate-800"
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    className="text-blue-600 dark:text-blue-500 transition-all duration-1000 ease-linear"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                {children}
            </div>
        </div>
    );
};

const TimerCard = () => {
    const {
        timeLeft, totalTime, isActive, mode, MODES,
        sessionsCompleted, longBreakInterval, setLongBreakInterval,
        switchMode, toggleTimer, resetTimer, updateModeDuration
    } = useTimer();
    const [isEditing, setIsEditing] = useState(false);

    const percentage = (timeLeft / totalTime) * 100;

    return (
        <div className="card flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-800 border-blue-100 dark:border-slate-700 relative">
            <button
                onClick={() => setIsEditing(!isEditing)}
                className="absolute top-4 right-4 text-slate-400 hover:text-blue-600 transition-colors"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>

            {isEditing ? (
                <div className="w-full max-w-xs space-y-4 py-8">
                    <h3 className="text-lg font-bold text-center mb-4">Timer Settings</h3>
                    {Object.keys(MODES).map((key) => (
                        <div key={key} className="flex items-center justify-between">
                            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">{MODES[key].label}</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={MODES[key].minutes}
                                    onChange={(e) => updateModeDuration(key, e.target.value)}
                                    className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-center"
                                    min="1"
                                    max="120"
                                />
                                <span className="text-xs text-slate-400">min</span>
                            </div>
                        </div>
                    ))}

                    <div className="border-t border-slate-100 dark:border-slate-700 my-4 pt-4">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Long Break Interval</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    value={longBreakInterval}
                                    onChange={(e) => setLongBreakInterval(parseInt(e.target.value) || 1)}
                                    className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-center"
                                    min="1"
                                    max="10"
                                />
                                <span className="text-xs text-slate-400">sessions</span>
                            </div>
                        </div>
                    </div>

                    <Button onClick={() => setIsEditing(false)} className="w-full mt-4">Done</Button>
                </div>
            ) : (
                <>
                    <div className="flex gap-2 mb-8 bg-blue-50 dark:bg-slate-900 p-1.5 rounded-xl">
                        {Object.keys(MODES).map((key) => (
                            <button
                                key={key}
                                onClick={() => switchMode(key)}
                                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${mode === key
                                        ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                                        : 'text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-300'
                                    }`}
                            >
                                {MODES[key].label}
                            </button>
                        ))}
                    </div>

                    <div className="mb-8 relative">
                        <CircularProgress size={280} strokeWidth={12} percentage={percentage}>
                            <div className="flex flex-col items-center">
                                <div className="text-6xl font-bold font-mono tracking-tighter text-blue-600 dark:text-blue-400">
                                    {formatTime(timeLeft)}
                                </div>
                                <div className="text-xs font-medium text-slate-400 mt-2">
                                    Session {sessionsCompleted % longBreakInterval + 1} of {longBreakInterval}
                                </div>
                            </div>
                        </CircularProgress>
                    </div>

                    <div className="flex gap-4 w-full max-w-xs">
                        <Button
                            onClick={toggleTimer}
                            className="flex-1 py-3 text-lg"
                        >
                            {isActive ? 'Pause' : 'Start'}
                        </Button>
                        <Button
                            onClick={resetTimer}
                            variant="secondary"
                            className="px-6"
                        >
                            Reset
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
};

export default TimerCard;
