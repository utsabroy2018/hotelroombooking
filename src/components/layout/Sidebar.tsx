import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  CalendarPlus, 
  DoorOpen, 
  Settings, 
  Hotel,
  FileText
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'New Booking', href: '/booking', icon: CalendarPlus },
  { name: 'All Bookings', href: '/bookings', icon: FileText },
  { name: 'Manage Rooms', href: '/admin/rooms', icon: DoorOpen },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 gradient-primary no-print">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-20 items-center gap-3 px-6 border-b border-sidebar-border">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-hotel-gold">
            <Hotel className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-serif font-bold text-sidebar-foreground">Hotel Manager</h1>
            <p className="text-xs text-sidebar-foreground/60">Room Booking System</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-primary'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                )}
              >
                <item.icon className={cn(
                  'h-5 w-5',
                  isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/60'
                )} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-sidebar-border p-4">
          <p className="text-xs text-sidebar-foreground/50 text-center">
            Offline Mode • Data stored locally
          </p>
        </div>
      </div>
    </aside>
  );
}
