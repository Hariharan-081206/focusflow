import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Button from '../UI/Button';

const RoomsList = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                // Mocking response if API fails for demo purposes, or just standard call
                const res = await api.get('/rooms');
                setRooms(res.data);
            } catch (error) {
                console.error("Failed to fetch rooms", error);
                // Fallback data for demo
                setRooms([
                    { id: 1, name: 'Deep Work Zone', users: 12, description: 'No distractions allowed.' },
                    { id: 2, name: 'Chill Lo-Fi', users: 5, description: 'Relaxing beats and study.' },
                    { id: 3, name: 'Pair Programming', users: 3, description: 'Find a partner.' },
                ]);
            } finally {
                setLoading(false);
            }
        };
        fetchRooms();
    }, []);

    const handleJoin = async (roomId) => {
        try {
            await api.post(`/rooms/${roomId}/join`);
            navigate(`/rooms/${roomId}`);
        } catch (error) {
            console.error("Failed to join room", error);
            // Navigate anyway for demo
            navigate(`/rooms/${roomId}`);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading rooms...</div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
                <div key={room.id} className="card hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white">{room.name}</h3>
                        <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full font-medium">
                            {room.users} users
                        </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mb-6 text-sm">
                        {room.description || 'Join this room to focus together.'}
                    </p>
                    <Button onClick={() => handleJoin(room.id)} className="w-full">
                        Join Room
                    </Button>
                </div>
            ))}
        </div>
    );
};

export default RoomsList;
