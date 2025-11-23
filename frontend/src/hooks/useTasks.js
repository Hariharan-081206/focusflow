import { useState, useEffect } from 'react';

const useTasks = () => {
    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem('focusflow_tasks');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('focusflow_tasks', JSON.stringify(tasks));
    }, [tasks]);

    const addTask = (text) => {
        const newTask = {
            id: Date.now(),
            text,
            completed: false,
            createdAt: new Date().toISOString(),
        };
        setTasks((prev) => [newTask, ...prev]);
    };

    const toggleTask = (id) => {
        setTasks((prev) =>
            prev.map((task) =>
                task.id === id ? { ...task, completed: !task.completed } : task
            )
        );
    };

    const deleteTask = (id) => {
        setTasks((prev) => prev.filter((task) => task.id !== id));
    };

    const clearCompleted = () => {
        setTasks((prev) => prev.filter((task) => !task.completed));
    };

    return { tasks, addTask, toggleTask, deleteTask, clearCompleted };
};

export default useTasks;
