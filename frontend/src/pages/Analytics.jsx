import React from 'react';

const StatCard = ({ label, value, trend }) => (
    <div className="card">
        <div className="text-sm text-secondary mb-1">{label}</div>
        <div className="text-3xl font-bold tracking-tight mb-2">{value}</div>
        {trend && (
            <div className={`text-xs ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {trend > 0 ? '+' : ''}{trend}% from last week
            </div>
        )}
    </div>
);

const BarChart = ({ data }) => (
    <div className="flex items-end justify-between h-48 gap-2 mt-8">
        {data.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 flex-1">
                <div
                    className="w-full bg-zinc-900 dark:bg-zinc-100 rounded-t-sm transition-all hover:opacity-80"
                    style={{ height: `${item.value}%` }}
                ></div>
                <span className="text-xs text-secondary">{item.label}</span>
            </div>
        ))}
    </div>
);

const Analytics = () => {
    // Mock data
    const weeklyData = [
        { label: 'Mon', value: 65 },
        { label: 'Tue', value: 45 },
        { label: 'Wed', value: 80 },
        { label: 'Thu', value: 30 },
        { label: 'Fri', value: 90 },
        { label: 'Sat', value: 20 },
        { label: 'Sun', value: 10 },
    ];

    return (
        <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold mb-8 tracking-tight">Analytics</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <StatCard label="Total Focus Time" value="42h 15m" trend={12} />
                <StatCard label="Sessions Completed" value="84" trend={8} />
                <StatCard label="Tasks Finished" value="156" trend={-5} />
            </div>

            <div className="card">
                <h3 className="font-bold mb-2">Weekly Activity</h3>
                <p className="text-sm text-secondary">Focus sessions per day</p>
                <BarChart data={weeklyData} />
            </div>
        </div>
    );
};

export default Analytics;
