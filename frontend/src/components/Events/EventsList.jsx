import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import EventCard from './EventCard';

const EventsList = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await api.get('/events');
                setEvents(res.data);
            } catch (error) {
                console.error("Failed to fetch events", error);
                // Fallback data
                setEvents([
                    {
                        id: 1,
                        title: 'Global Deep Work Session',
                        location: 'Online (Zoom)',
                        date: '2023-12-01T10:00:00',
                        description: 'Join 500+ developers for a 4-hour deep work marathon.'
                    },
                    {
                        id: 2,
                        title: 'React Performance Workshop',
                        location: 'San Francisco, CA',
                        date: '2023-12-15T14:00:00',
                        description: 'Learn how to optimize your React apps for speed.'
                    },
                    {
                        id: 3,
                        title: 'Mindfulness for Coders',
                        location: 'Discord Stage',
                        date: '2023-11-28T18:00:00',
                        description: 'Guided meditation session specifically for developers.'
                    },
                ]);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    if (loading) return <div className="p-8 text-center">Loading events...</div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
                <EventCard key={event.id} event={event} />
            ))}
        </div>
    );
};

export default EventsList;
