import React from 'react';

const StreakCard = () => {
    // Mock data - in a real app this would come from local storage or backend
    const stats = {
        currentStreak: 23,
        longestStreak: 47,
        totalHours: 142,
        sessions: 341
    };

    return (
        <div className="card bg-gradient-to-br from-blue-600 to-blue-700 text-white border-none">
            <h3 className="font-bold text-lg mb-6 opacity-90">Your Progress</h3>
            <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                        <span className="text-xl">🔥</span>
                        <span className="font-medium text-sm opacity-90">Current Streak</span>
                    </div>
                    <span className="font-bold">{stats.currentStreak} days</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                        <span className="text-xl">⚡</span>
                        <span className="font-medium text-sm opacity-90">Longest Streak</span>
                    </div>
                    <span className="font-bold">{stats.longestStreak} days</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                        <span className="text-xl">🕐</span>
                        <span className="font-medium text-sm opacity-90">Total Focus Time</span>
                    </div>
                    <span className="font-bold">{stats.totalHours} hours</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                        <span className="text-xl">📊</span>
                        <span className="font-medium text-sm opacity-90">Sessions Completed</span>
                    </div>
                    <span className="font-bold">{stats.sessions} sessions</span>
                </div>
            </div>
        </div>
    );
};

export default StreakCard;
