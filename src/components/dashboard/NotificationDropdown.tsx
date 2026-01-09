import { Bell, TrendingUp, AlertTriangle, Brain, Info, Check, Trash2 } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

const NotificationIcon = ({ type }: { type: string }) => {
    const iconClass = "h-4 w-4";
    switch (type) {
        case 'high_risk':
            return <AlertTriangle className={cn(iconClass, "text-destructive")} />;
        case 'portfolio':
            return <TrendingUp className={cn(iconClass, "text-primary")} />;
        case 'model':
            return <Brain className={cn(iconClass, "text-accent")} />;
        case 'system':
            return <Info className={cn(iconClass, "text-muted-foreground")} />;
        default:
            return <Bell className={iconClass} />;
    }
};

const formatTimestamp = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
};

export function NotificationDropdown() {
    const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();
    const recentNotifications = notifications.slice(0, 10);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative rounded-full hover:bg-muted/50 transition-all"
                >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <Badge
                            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary text-primary-foreground border-2 border-background"
                            variant="default"
                        >
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </Badge>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                        <Badge variant="secondary" className="ml-2">
                            {unreadCount} new
                        </Badge>
                    )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {recentNotifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                        <Bell className="h-12 w-12 text-muted-foreground/50 mb-3" />
                        <p className="text-sm text-muted-foreground">No notifications yet</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">
                            You'll see updates here
                        </p>
                    </div>
                ) : (
                    <>
                        <ScrollArea className="h-[300px]">
                            <div className="space-y-1 p-1">
                                {recentNotifications.map((notification) => (
                                    <DropdownMenuItem
                                        key={notification.id}
                                        className={cn(
                                            "flex items-start gap-3 p-3 cursor-pointer",
                                            "hover:bg-muted/50 focus:bg-muted/50",
                                            "data-[highlighted]:bg-muted/50",
                                            !notification.read && "bg-primary/5"
                                        )}
                                        onClick={() => markAsRead(notification.id)}
                                    >
                                        <div className="mt-0.5">
                                            <NotificationIcon type={notification.type} />
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <p className={cn(
                                                "text-sm leading-tight text-foreground",
                                                !notification.read && "font-semibold"
                                            )}>
                                                {notification.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground leading-tight">
                                                {notification.message}
                                            </p>
                                            <p className="text-xs text-muted-foreground/70">
                                                {formatTimestamp(notification.timestamp)}
                                            </p>
                                        </div>
                                        {!notification.read && (
                                            <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                                        )}
                                    </DropdownMenuItem>
                                ))}
                            </div>
                        </ScrollArea>
                        <DropdownMenuSeparator />
                        <div className="flex gap-2 p-2">
                            {unreadCount > 0 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="flex-1 h-8"
                                    onClick={markAllAsRead}
                                >
                                    <Check className="h-3 w-3 mr-1" />
                                    Mark all read
                                </Button>
                            )}
                            <Button
                                variant="ghost"
                                size="sm"
                                className="flex-1 h-8 text-destructive hover:text-destructive"
                                onClick={clearAll}
                            >
                                <Trash2 className="h-3 w-3 mr-1" />
                                Clear all
                            </Button>
                        </div>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
