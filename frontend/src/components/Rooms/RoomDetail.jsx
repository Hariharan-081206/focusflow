import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useSocket from '../../hooks/useSocket';
import Button from '../UI/Button';
import dayjs from 'dayjs';

const RoomDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { socket, isConnected } = useSocket();
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!socket) return;

        // Join room
        socket.emit('room:join', id);

        // Listen for messages
        const handleMessage = (msg) => {
            setMessages((prev) => [...prev, msg]);
        };

        socket.on('room:message', handleMessage);

        return () => {
            socket.emit('room:leave', id);
            socket.off('room:message', handleMessage);
        };
    }, [socket, id]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = (e) => {
        e.preventDefault();
        if (!inputText.trim() || !socket) return;

        const msgPayload = {
            roomId: id,
            text: inputText,
            timestamp: new Date().toISOString(),
            user: 'Me', // In real app, get from auth
        };

        // Optimistic update
        setMessages((prev) => [...prev, msgPayload]);

        socket.emit('room:message', msgPayload);
        setInputText('');
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] card p-0 overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                <h2 className="font-bold text-lg">Room #{id}</h2>
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    <span className="text-xs text-slate-500">{isConnected ? 'Live' : 'Disconnected'}</span>
                    <Button variant="ghost" onClick={() => navigate('/rooms')} className="ml-2 text-xs">
                        Leave
                    </Button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
                {messages.length === 0 && (
                    <div className="text-center text-slate-400 mt-10">No messages yet. Start the conversation!</div>
                )}
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex flex-col ${msg.user === 'Me' ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${msg.user === 'Me'
                                ? 'bg-primary text-white rounded-tr-none'
                                : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-none shadow-sm'
                            }`}>
                            <p className="text-sm">{msg.text}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 px-1">
                            {msg.user} • {dayjs(msg.timestamp).format('HH:mm')}
                        </span>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
                <form onSubmit={sendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <Button type="submit" disabled={!isConnected}>Send</Button>
                </form>
            </div>
        </div>
    );
};

export default RoomDetail;
