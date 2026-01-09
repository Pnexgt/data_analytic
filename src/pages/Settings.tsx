import { useState, useEffect } from 'react';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, Bell, Shield, Database, Palette, Globe, ChevronRight } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNotifications } from '@/context/NotificationContext';

type SettingsTab = 'profile' | 'notifications' | 'appearance' | 'security' | 'api' | 'language';

// ProfileSettings Component
const ProfileSettings = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);

    // Load saved profile data from localStorage or use defaults from Google auth
    const [formData, setFormData] = useState(() => {
        const saved = localStorage.getItem('userProfile');
        if (saved) {
            return JSON.parse(saved);
        }
        // Parse Google user name into first/last if available
        const nameParts = user?.name?.split(' ') || [];
        return {
            firstName: nameParts[0] || 'John',
            lastName: nameParts.slice(1).join(' ') || 'Doe',
            email: user?.email || 'john.doe@example.com',
            company: 'LendSight Inc.'
        };
    });

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        setIsSaving(true);

        // Simulate save delay for better UX
        setTimeout(() => {
            // Save to localStorage
            localStorage.setItem('userProfile', JSON.stringify(formData));

            // Dispatch custom event to notify Header component
            window.dispatchEvent(new Event('profileUpdated'));

            setIsSaving(false);
            toast({
                title: "Profile updated",
                description: "Your profile information has been saved successfully.",
            });
        }, 500);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your account profile information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                            id="firstName"
                            value={formData.firstName}
                            onChange={(e) => handleChange('firstName', e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                            id="lastName"
                            value={formData.lastName}
                            onChange={(e) => handleChange('lastName', e.target.value)}
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="company">Company</Label>
                    <Input
                        id="company"
                        value={formData.company}
                        onChange={(e) => handleChange('company', e.target.value)}
                    />
                </div>
                <div className="pt-4">
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

// NotificationSettings Component
const NotificationSettings = () => {
    const { preferences, updatePreferences } = useNotifications();

    const handleToggle = (key: keyof typeof preferences) => {
        updatePreferences({ [key]: !preferences[key] });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Choose what notifications you want to receive</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="text-base">High Risk Alerts</Label>
                        <p className="text-sm text-muted-foreground">Get notified when loans exceed risk threshold</p>
                    </div>
                    <Switch
                        checked={preferences.highRiskAlerts}
                        onCheckedChange={() => handleToggle('highRiskAlerts')}
                    />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="text-base">Portfolio Updates</Label>
                        <p className="text-sm text-muted-foreground">Daily portfolio performance summaries</p>
                    </div>
                    <Switch
                        checked={preferences.portfolioUpdates}
                        onCheckedChange={() => handleToggle('portfolioUpdates')}
                    />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="text-base">Model Predictions</Label>
                        <p className="text-sm text-muted-foreground">Notifications for new ML predictions</p>
                    </div>
                    <Switch
                        checked={preferences.modelPredictions}
                        onCheckedChange={() => handleToggle('modelPredictions')}
                    />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="text-base">System Updates</Label>
                        <p className="text-sm text-muted-foreground">Updates about system maintenance and features</p>
                    </div>
                    <Switch
                        checked={preferences.systemUpdates}
                        onCheckedChange={() => handleToggle('systemUpdates')}
                    />
                </div>
            </CardContent>
        </Card>
    );
};

const Settings = () => {
    const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

    const navItems = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'security', label: 'Security', icon: Shield },
        { id: 'api', label: 'API & Integrations', icon: Database },
        { id: 'language', label: 'Language & Region', icon: Globe },
    ] as const;

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="container mx-auto px-6 py-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
                    <p className="text-muted-foreground mt-1">
                        Manage your account settings and preferences
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Settings Navigation */}
                    <div className="lg:col-span-1">
                        <Card className="border-none shadow-none bg-transparent lg:bg-card lg:border lg:shadow-sm">
                            <CardContent className="p-0 lg:p-4 space-y-1">
                                {navItems.map((item) => (
                                    <Button
                                        key={item.id}
                                        variant="ghost"
                                        className={cn(
                                            "w-full justify-between group",
                                            activeTab === item.id
                                                ? "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                                                : "text-muted-foreground hover:bg-muted"
                                        )}
                                        onClick={() => setActiveTab(item.id as SettingsTab)}
                                    >
                                        <div className="flex items-center">
                                            <item.icon className={cn("mr-3 h-4 w-4", activeTab === item.id ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                                            <span className={cn(activeTab === item.id && "font-medium")}>{item.label}</span>
                                        </div>
                                        {activeTab === item.id && <ChevronRight className="h-4 w-4 opacity-50" />}
                                    </Button>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Settings Content */}
                    <div className="lg:col-span-3">
                        {/* Profile Settings */}
                        {activeTab === 'profile' && (
                            <div className="space-y-6 animate-fade-in">
                                <ProfileSettings />
                            </div>
                        )}

                        {/* Notifications */}
                        {activeTab === 'notifications' && (
                            <div className="space-y-6 animate-fade-in">
                                <NotificationSettings />
                            </div>
                        )}

                        {/* Appearance */}
                        {activeTab === 'appearance' && (
                            <div className="space-y-6 animate-fade-in">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Appearance</CardTitle>
                                        <CardDescription>Customize the look and feel of the application</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label className="text-base">Dark Mode</Label>
                                                <p className="text-sm text-muted-foreground">Use the theme toggle in the header to switch themes</p>
                                            </div>
                                        </div>
                                        <Separator />
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label className="text-base">Compact View</Label>
                                                <p className="text-sm text-muted-foreground">Show more data with reduced spacing</p>
                                            </div>
                                            <Switch />
                                        </div>
                                        <Separator />
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label className="text-base">Reduced Motion</Label>
                                                <p className="text-sm text-muted-foreground">Minimize animations across the dashboard</p>
                                            </div>
                                            <Switch />
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* Security */}
                        {activeTab === 'security' && (
                            <div className="space-y-6 animate-fade-in">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Security Settings</CardTitle>
                                        <CardDescription>Manage your password and security preferences</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="current-password">Current Password</Label>
                                            <Input id="current-password" type="password" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="new-password">New Password</Label>
                                            <Input id="new-password" type="password" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="confirm-password">Confirm New Password</Label>
                                            <Input id="confirm-password" type="password" />
                                        </div>
                                        <div className="pt-4">
                                            <Button>Update Password</Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* API Configuration */}
                        {activeTab === 'api' && (
                            <div className="space-y-6 animate-fade-in">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>API Configuration</CardTitle>
                                        <CardDescription>Backend API endpoint settings</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="apiUrl">API Base URL</Label>
                                            <Input id="apiUrl" defaultValue="http://localhost:8000" />
                                            <p className="text-sm text-muted-foreground">Current backend API endpoint connection</p>
                                        </div>
                                        <Separator />
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label className="text-base">Auto-refresh Data</Label>
                                                <p className="text-sm text-muted-foreground">Automatically refresh dashboard data every 30 seconds</p>
                                            </div>
                                            <Switch defaultChecked />
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* Language */}
                        {activeTab === 'language' && (
                            <div className="space-y-6 animate-fade-in">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Language & Region</CardTitle>
                                        <CardDescription>Set your preferred language and regional settings</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground text-center">
                                            Language settings are controlled by your browser preference and system locale.
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Settings;
