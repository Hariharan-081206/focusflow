import React, { useState } from 'react';
import useTasks from '../hooks/useTasks';
import Button from '../components/UI/Button';

const Tasks = () => {
    const { tasks, addTask, toggleTask, deleteTask, clearCompleted } = useTasks();
    const [inputValue, setInputValue] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;
        addTask(inputValue);
        setInputValue('');
    };

    const activeCount = tasks.filter(t => !t.completed).length;

    return (
        <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold tracking-tight">Tasks</h2>
                <span className="text-sm text-secondary font-medium">
                    {activeCount} pending
                </span>
            </div>

            <div className="card mb-8">
                <form onSubmit={handleSubmit} className="flex gap-3">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Add a new task..."
                        className="flex-1 bg-transparent border-b border-zinc-200 dark:border-zinc-700 px-0 py-2 focus:outline-none focus:border-primary dark:focus:border-white transition-colors placeholder-zinc-400"
                    />
                    <Button type="submit" disabled={!inputValue.trim()}>Add</Button>
                </form>
            </div>

            <div className="space-y-2">
                {tasks.length === 0 && (
                    <div className="text-center py-12 text-zinc-400">
                        No tasks yet. Add one to get started.
                    </div>
                )}

                {tasks.map((task) => (
                    <div
                        key={task.id}
                        className={`group flex items-center gap-4 p-4 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 transition-all ${task.completed ? 'opacity-50' : ''
                            }`}
                    >
                        <button
                            onClick={() => toggleTask(task.id)}
                            className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${task.completed
                                    ? 'bg-primary border-primary text-white'
                                    : 'border-zinc-300 dark:border-zinc-600 hover:border-primary'
                                }`}
                        >
                            {task.completed && (
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            )}
                        </button>

                        <span className={`flex-1 ${task.completed ? 'line-through text-zinc-400' : ''}`}>
                            {task.text}
                        </span>

                        <button
                            onClick={() => deleteTask(task.id)}
                            className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-red-500 transition-all"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                ))}
            </div>

            {tasks.some(t => t.completed) && (
                <div className="mt-8 flex justify-center">
                    <Button variant="ghost" onClick={clearCompleted} className="text-xs">
                        Clear Completed
                    </Button>
                </div>
            )}
        </div>
    );
};

export default Tasks;
