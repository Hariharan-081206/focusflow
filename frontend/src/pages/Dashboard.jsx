import React from 'react';
import TimerCard from '../components/Timer/TimerCard';
import StreakCard from '../components/UI/StreakCard';
import Button from '../components/UI/Button';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Timer */}
            <section className="lg:col-span-2 space-y-8">
                <div>
                    <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Focus Timer</h2>
                    <TimerCard />
                </div>

                <div className="card">
                    <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                        <Button onClick={() => navigate('/rooms')} className="w-full justify-between group">
                            <span>Join a Focus Room</span>
                            <span className="group-hover:translate-x-1 transition-transform">→</span>
                        </Button>
                        <Button onClick={() => navigate('/tasks')} variant="secondary" className="w-full justify-between group">
                            <span>Manage Tasks</span>
                            <span className="group-hover:translate-x-1 transition-transform">→</span>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Right Column: Stats */}
            <section className="space-y-8">
                <div>
                    <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Stats</h2>
                    <StreakCard />
                </div>

                <div className="card">
                    <h3 className="text-lg font-bold mb-4">Daily Goal</h3>
                    <div className="flex items-end gap-2 mb-2">
                        <span className="text-3xl font-bold text-blue-600">2.5</span>
                        <span className="text-slate-500 mb-1">/ 4 hours</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5">
                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '62%' }}></div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Dashboard;
