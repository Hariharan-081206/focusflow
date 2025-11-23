import React from 'react';
import RoomsList from '../components/Rooms/RoomsList';

const Rooms = () => {
    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Active Rooms</h2>
                <button className="text-primary hover:underline">Create Room +</button>
            </div>
            <RoomsList />
        </div>
    );
};

export default Rooms;
