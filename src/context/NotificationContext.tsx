import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';

export interface Notification {
    id: string;
    type: 'high_risk' | 'portfolio' | 'model' | 'system';
    title: string;
    message: string;
    timestamp: number;
    read: boolean;
}

export interface NotificationPreferences {
    highRiskAlerts: boolean;
    portfolioUpdates: boolean;
    modelPredictions: boolean;
    systemUpdates: boolean;
}

interface NotificationContextType {
    notifications: Notification[];
    preferences: NotificationPreferences;
    unreadCount: number;
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    clearAll: () => void;
    updatePreferences: (prefs: Partial<NotificationPreferences>) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const STORAGE_KEY_NOTIFICATIONS = 'lendsight_notifications';
const STORAGE_KEY_PREFERENCES = 'lendsight_notification_preferences';

const defaultPreferences: NotificationPreferences = {
    highRiskAlerts: true,
    portfolioUpdates: true,
    modelPredictions: false,
    systemUpdates: true,
};

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    const [notifications, setNotifications] = useState<Notification[]>(() => {
        const saved = localStorage.getItem(STORAGE_KEY_NOTIFICATIONS);
        return saved ? JSON.parse(saved) : [];
    });

    const [preferences, setPreferences] = useState<NotificationPreferences>(() => {
        const saved = localStorage.getItem(STORAGE_KEY_PREFERENCES);
        return saved ? JSON.parse(saved) : defaultPreferences;
    });

    // Save to localStorage whenever notifications change
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(notifications));
    }, [notifications]);

    // Save to localStorage whenever preferences change
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_PREFERENCES, JSON.stringify(preferences));
    }, [preferences]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
        // Check if this type of notification is enabled
        const isEnabled =
            (notification.type === 'high_risk' && preferences.highRiskAlerts) ||
            (notification.type === 'portfolio' && preferences.portfolioUpdates) ||
            (notification.type === 'model' && preferences.modelPredictions) ||
            (notification.type === 'system' && preferences.systemUpdates);

        if (!isEnabled) return;

        const newNotification: Notification = {
            ...notification,
            id: `${Date.now()}-${Math.random()}`,
            timestamp: Date.now(),
            read: false,
        };

        setNotifications(prev => [newNotification, ...prev].slice(0, 50)); // Keep last 50 notifications

        // Show toast notification
        const icon = {
            high_risk: '⚠️',
            portfolio: '📊',
            model: '🤖',
            system: 'ℹ️',
        }[notification.type];

        toast(`${icon} ${notification.title}`, {
            description: notification.message,
            duration: 5000,
        });
    };

    const markAsRead = (id: string) => {
        setNotifications(prev =>
            prev.map(n => (n.id === id ? { ...n, read: true } : n))
        );
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const clearAll = () => {
        setNotifications([]);
    };

    const updatePreferences = (prefs: Partial<NotificationPreferences>) => {
        setPreferences(prev => ({ ...prev, ...prefs }));
        toast.success('Notification preferences updated');
    };

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                preferences,
                unreadCount,
                addNotification,
                markAsRead,
                markAllAsRead,
                clearAll,
                updatePreferences,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
}
