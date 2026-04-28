import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/useAppStore';
import { Home, ShieldAlert, FileText, Phone, Users } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from '@/lib/i18n';

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
    mobile?: boolean;
}

export const Sidebar = ({ className, mobile, ...props }: SidebarProps) => {
    const { role } = useAppStore();
    const location = useLocation();
    const { t } = useTranslation();

    const citizenNav = [
        { title: t('dashboard'), icon: Home, href: '/dashboard/citizen' },
        { title: t('reportIssue'), icon: ShieldAlert, href: '/dashboard/report' },
        { title: t('trackStatus'), icon: FileText, href: '/dashboard/track-status' },
        { title: t('authorityContact'), icon: Phone, href: '/dashboard/authority-contact' },
        { title: t('workers'), icon: Users, href: '/dashboard/workers' },
    ];

    const authorityNav = [
        { title: t('dashboard'), icon: Home, href: '/dashboard/authority' },
        { title: t('authorityContact'), icon: Phone, href: '/dashboard/authority-contact' },
        { title: t('workers'), icon: Users, href: '/dashboard/workers' },
    ];

    const navItems = role === 'citizen' ? citizenNav : authorityNav;

    return (
        <div className={cn('h-full border-r border-border bg-card transition-colors duration-300', className)} {...props}>
            <div className="space-y-4 py-4">
                {mobile && (
                    <div className="px-6 py-3 border-b border-border">
                        <div className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700">
                                <span className="font-black text-base text-white leading-none">N</span>
                            </div>
                            <div>
                                <h2 className="text-base font-black tracking-tight text-foreground">NILA</h2>
                                <p className="text-xs text-muted-foreground">{role === 'citizen' ? 'Citizen Portal' : 'Authority Portal'}</p>
                            </div>
                        </div>
                    </div>
                )}
                <div className="px-3 py-2">
                    <h2 className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                        Navigation
                    </h2>
                    <div className="space-y-1">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.href;
                            return (
                                <Button
                                    key={item.title}
                                    variant="ghost"
                                    className={cn(
                                        'w-full justify-start text-muted-foreground hover:text-foreground hover:bg-accent',
                                        isActive && 'bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary transition-all font-medium'
                                    )}
                                    asChild
                                >
                                    <Link to={item.href}>
                                        <item.icon className="mr-2 h-4 w-4" />
                                        {item.title}
                                    </Link>
                                </Button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Logout Footer */}
            <div className="absolute w-full bottom-0 p-4 border-t border-border bg-card mt-auto">
                <Button
                    variant="ghost"
                    className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-950/30"
                    onClick={() => {
                        useAppStore.getState().logout();
                    }}
                    asChild
                >
                    <Link to="/role-selection">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-4 w-4 lucide lucide-log-out"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg>
                        Logout
                    </Link>
                </Button>
            </div>
        </div>
    );
};
