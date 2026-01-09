import { useState, useEffect } from 'react';
import { TrendingUp, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { NotificationDropdown } from '@/components/dashboard/NotificationDropdown';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Header() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [displayName, setDisplayName] = useState<string>('');

  // Load display name from localStorage or fallback to Google auth
  useEffect(() => {
    const loadDisplayName = () => {
      const savedProfile = localStorage.getItem('userProfile');
      if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        const fullName = `${profile.firstName} ${profile.lastName}`.trim();
        setDisplayName(fullName || user?.name || 'User');
      } else {
        setDisplayName(user?.name || 'User');
      }
    };

    loadDisplayName();

    // Listen for storage changes (when settings are saved)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'userProfile') {
        loadDisplayName();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Also listen for custom event from same window
    const handleCustomStorageEvent = () => {
      loadDisplayName();
    };
    window.addEventListener('profileUpdated', handleCustomStorageEvent);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('profileUpdated', handleCustomStorageEvent);
    };
  }, [user]);

  const navItems = [
    { path: '/', label: 'Overview' },
    { path: '/portfolio', label: 'Portfolio' },
    { path: '/models', label: 'Models' },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/5 shadow-premium">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-4 group transition-transform duration-300 active:scale-95">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center glow-primary transition-transform duration-500 group-hover:rotate-6">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-extrabold tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
              LendSight
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 mt-1">
              FINANCE INTELLIGENCE
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'nav-link px-5 py-2 transition-all duration-300 rounded-full',
                    isActive ? 'active text-primary bg-primary/10' : 'text-muted-foreground hover:bg-muted/50'
                  )}
                >
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <NotificationDropdown />

          <div className="hidden md:flex items-center gap-3 ml-4 pl-6 border-l border-white/10">
            <div className="flex flex-col items-end mr-1">
              <span className="text-xs font-bold leading-none">{displayName}</span>
              <span className="text-[10px] opacity-40 mt-1 uppercase font-bold tracking-wider">Lead Analyst</span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-10 h-10 rounded-xl bg-gradient-to-br from-muted to-muted/50 border border-white/5 flex items-center justify-center premium-shadow overflow-hidden hover:brightness-110 transition-all cursor-pointer">
                  {user?.picture ? (
                    <img src={user.picture} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-extrabold text-foreground/70">
                      {user?.name?.charAt(0) || 'U'}
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/settings" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
