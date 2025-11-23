import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Button from '../UI/Button';

const Header = () => {
    const { user, logout } = useAuth();

    return (
        <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 fixed top-0 right-0 left-0 md:left-64 z-10 px-6 flex items-center justify-between transition-colors duration-200">
            <div className="md:hidden">
                <span className="text-2xl text-slate-600 dark:text-slate-300">☰</span>
            </div>
            <div className="flex items-center gap-4 ml-auto">
                <div className="text-sm text-slate-600 dark:text-slate-300">
                    Welcome back, <span className="font-semibold text-slate-900 dark:text-white">{user?.name || 'User'}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <Button variant="ghost" onClick={logout} className="text-xs px-3 py-1">
                    Logout
                </Button>
            </div>
        </header>
    );
};

export default Header;
