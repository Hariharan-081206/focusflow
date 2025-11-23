import React from 'react';
import Button from '../UI/Button';
import dayjs from 'dayjs';

const EventCard = ({ event }) => {
    return (
        <div className="card flex flex-col h-full hover:shadow-md transition-all">
            <div className="h-32 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg mb-4 flex items-center justify-center text-white text-4xl">
                📅
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">{event.title}</h3>
            <div className="text-sm text-slate-500 dark:text-slate-400 mb-4 space-y-1">
                <p className="flex items-center gap-2">
                    <span>📍</span> {event.location}
                </p>
                <p className="flex items-center gap-2">
                    <span>⏰</span> {dayjs(event.date).format('MMM D, YYYY h:mm A')}
                </p>
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-sm mb-6 flex-1">
                {event.description}
            </p>
            <div className="flex gap-2 mt-auto">
                <Button className="flex-1 text-sm">Register</Button>
                <Button variant="secondary" className="flex-1 text-sm">Details</Button>
            </div>
        </div>
    );
};

export default EventCard;
