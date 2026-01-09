import React, { createContext, useContext, useState, useEffect } from 'react';
import { googleLogout, useGoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

interface User {
    name: string;
    email: string;
    picture: string;
    sub: string;
}

interface AuthContextType {
    user: User | null;
    login: (token: string) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        // Check for stored token
        const token = localStorage.getItem('auth_token');
        if (token) {
            if (token === 'DEMO_TOKEN') {
                setUser({
                    name: 'Demo Analyst',
                    email: 'analyst@lendsight.ai',
                    picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
                    sub: 'demo-123'
                });
            } else {
                try {
                    const decoded = jwtDecode<User>(token);
                    setUser(decoded);
                } catch (error) {
                    localStorage.removeItem('auth_token');
                }
            }
        }
    }, []);

    const login = (token: string) => {
        localStorage.setItem('auth_token', token);

        if (token === 'DEMO_TOKEN') {
            setUser({
                name: 'Demo Analyst',
                email: 'analyst@lendsight.ai',
                picture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
                sub: 'demo-123'
            });
            return;
        }

        const decoded = jwtDecode<User>(token);
        setUser(decoded);
    };

    const logout = () => {
        googleLogout();
        localStorage.removeItem('auth_token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
