import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Sidebar } from '@/components/layout/Sidebar';
import { Menu, MapPin, Loader2, User, Bell } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

async function reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
            { headers: { 'Accept-Language': 'en' } }
        );
        const data = await res.json();
        const addr = data.address;
        const city =
            addr.city || addr.town || addr.village || addr.county || addr.state_district || '';
        const state = addr.state || '';
        return city ? `${city}, ${state}` : state || 'Location acquired';
    } catch {
        return 'Location unavailable';
    }
}

export const Header = () => {
    const navigate = useNavigate();
    const { userProfile, setUserLocation, userLocation, role, notifications, markNotificationsRead, language, setLanguage } = useAppStore();
    const [locationText, setLocationText] = useState<string>('Locating...');
    const [isLocating, setIsLocating] = useState(true);

    const unreadCount = notifications ? notifications.filter(n => !n.isRead).length : 0;

    useEffect(() => {
        if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
            Notification.requestPermission();
        }

        if (userLocation?.addressText) {
            setLocationText(userLocation.addressText);
            setIsLocating(false);
            return;
        }
        if (!navigator.geolocation) {
            setLocationText('Location unavailable');
            setIsLocating(false);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude: lat, longitude: lng } = pos.coords;
                const addressText = await reverseGeocode(lat, lng);
                setUserLocation({ lat, lng, addressText });
                setLocationText(addressText);
                setIsLocating(false);
            },
            () => {
                setLocationText('Salem, Tamil Nadu');
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }, []);

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 transition-colors duration-300">
            <div className="flex h-14 items-center justify-between px-4 md:px-6">
                {/* Left: hamburger + N logo */}
                <div className="flex items-center gap-3">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-accent">
                                <Menu className="h-5 w-5" />
                                <span className="sr-only">Toggle Menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-72 p-0 bg-background border-border">
                            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                            <SheetDescription className="sr-only">Application navigation links</SheetDescription>
                            <Sidebar mobile />
                        </SheetContent>
                    </Sheet>

                    {/* N logo → citizen dashboard */}
                    <Link
                        to="/dashboard/citizen"
                        className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-lg shadow-blue-900/40 hover:opacity-90 transition-opacity"
                        title="Home"
                    >
                        <span className="font-black text-lg text-white leading-none">N</span>
                    </Link>
                </div>

                {/* Right: location + profile */}
                <div className="flex items-center gap-3">
                    {/* Real-time location */}
                    <div className="hidden sm:flex items-center gap-1.5 text-muted-foreground text-xs bg-secondary border border-border rounded-full px-3 py-1.5 transition-colors">
                        {isLocating ? (
                            <Loader2 className="h-3 w-3 animate-spin text-blue-400" />
                        ) : (
                            <MapPin className="h-3 w-3 text-blue-400" />
                        )}
                        <span className="max-w-[160px] truncate">{locationText}</span>
                    </div>

                    {role === 'citizen' && (
                        <DropdownMenu onOpenChange={(open) => {
                            if (!open) setTimeout(markNotificationsRead, 300);
                        }}>
                            <DropdownMenuTrigger asChild>
                                <button className="relative p-2 rounded-full hover:bg-accent text-muted-foreground transition-colors outline-none focus:ring-2 focus:ring-primary/20">
                                    <Bell className="h-5 w-5" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 border border-background"></span>
                                        </span>
                                    )}
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-[300px] sm:w-[350px] bg-card border-border shadow-xl rounded-xl overflow-hidden mt-2">
                                <div className="p-3 border-b flex justify-between items-center bg-secondary/50">
                                    <h3 className="font-semibold text-sm text-foreground">Notifications</h3>
                                    {unreadCount > 0 && <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">{unreadCount} New</span>}
                                </div>
                                <div className="max-h-[350px] overflow-y-auto">
                                    {!notifications || notifications.length === 0 ? (
                                        <div className="p-6 text-center text-sm text-muted-foreground italic flex flex-col items-center gap-2">
                                            <Bell className="h-8 w-8 text-muted-foreground/30" />
                                            <span>No system notifications</span>
                                        </div>
                                    ) : (
                                        notifications.map((notif) => (
                                            <DropdownMenuItem key={notif.id} className="p-3 focus:bg-accent cursor-pointer border-b border-border/50 last:border-0 flex flex-col items-start gap-1 outline-none transition-colors">
                                                <p className={`text-sm leading-tight text-foreground ${!notif.isRead ? 'font-semibold' : ''}`}>{notif.message}</p>
                                                <p className="text-[10px] text-muted-foreground">{new Date(notif.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</p>
                                                {!notif.isRead && <span className="absolute left-2 top-[35%] w-1.5 h-1.5 bg-blue-500 rounded-full"></span>}
                                            </DropdownMenuItem>
                                        ))
                                    )}
                                </div>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}

                    <button
                        onClick={() => setLanguage(language === 'english' ? 'tamil' : 'english')}
                        className="flex items-center gap-1 text-xs font-bold px-2 py-1.5 rounded-md hover:bg-accent transition-colors border border-border bg-secondary ml-1"
                        title="Toggle Language"
                    >
                        <span className={language === 'english' ? 'text-primary' : 'text-muted-foreground'}>EN</span>
                        <span className="text-border">|</span>
                        <span className={language === 'tamil' ? 'text-primary' : 'text-muted-foreground'}>தமிழ்</span>
                    </button>
                    <ThemeToggle />

                    {/* Profile avatar → profile page */}
                    <button
                        onClick={() => navigate('/dashboard/profile')}
                        className="relative h-9 w-9 rounded-full ring-2 ring-border hover:ring-primary transition-all overflow-hidden"
                        title="View Profile"
                    >
                        <Avatar className="h-9 w-9">
                            {userProfile.photoUrl ? (
                                <AvatarImage src={userProfile.photoUrl} alt={userProfile.name} />
                            ) : null}
                            <AvatarFallback className="bg-gradient-to-br from-blue-800 to-indigo-900 text-white text-sm font-semibold">
                                {userProfile.name ? (
                                    userProfile.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
                                ) : (
                                    <User className="h-4 w-4" />
                                )}
                            </AvatarFallback>
                        </Avatar>
                    </button>
                </div>
            </div>
        </header>
    );
};
