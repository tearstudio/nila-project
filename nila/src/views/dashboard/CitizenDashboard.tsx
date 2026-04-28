import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/useAppStore';
import {
    ShieldAlert,
    MapPin,
    Clock,
    Camera,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Phone,
    Navigation,
    ListChecks,
} from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { toast } from 'sonner';
import L from 'leaflet';

// Center map on user location
const FlyToLocation = ({ lat, lng }: { lat: number; lng: number }) => {
    const map = useMap();
    map.flyTo([lat, lng], 15, { duration: 1.5 });
    return null;
};

type StatusKey = 'Pending' | 'In Review' | 'Dispatched' | 'Resolved';

const statusConfig: Record<StatusKey, { label: string; color: string }> = {
    'Pending': { label: 'Pending', color: 'bg-red-900/50 text-red-400 border-red-700' },
    'In Review': { label: 'In Review', color: 'bg-yellow-900/50 text-yellow-400 border-yellow-700' },
    'Dispatched': { label: 'Dispatched', color: 'bg-blue-900/50 text-blue-400 border-blue-700' },
    'Resolved': { label: 'Resolved', color: 'bg-green-900/50 text-green-400 border-green-700' },
};

export default function CitizenDashboard() {
    const { complaints, userProfile, language, setUserLocation, userLocation, civicAnnouncements } = useAppStore();
    const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number } | null>(null);
    const [isLocating, setIsLocating] = useState(false);
    const mapRef = useRef<L.Map | null>(null);

    const activeAlerts = complaints.filter((c) => c.status !== 'Resolved');

    const t = {
        reportBtn: language === 'tamil' ? 'சிக்கலை புகாரளி' : 'Report an Issue',
        trackBtn: language === 'tamil' ? 'நிலையை கண்காணி' : 'Track Status',
        riskMap: language === 'tamil' ? 'அபாய வரைபடம்' : 'Live Risk Map',
        activeAlerts: language === 'tamil' ? 'செயலில் உள்ள எச்சரிக்கைகள்' : 'Active Alerts',
        howItWorks: language === 'tamil' ? 'எப்படி வேலை செய்கிறது' : 'How It Works',
        useMyLocation: language === 'tamil' ? 'என் இடத்தை பயன்படுத்து' : 'Use My Location',
    };

    const howItWorksSteps = [
        {
            icon: Phone,
            step: '01',
            title: 'Register & Verify',
            desc: 'Login with your phone number and OTP.',
            color: 'text-blue-400',
            bg: 'bg-blue-900/30',
        },
        {
            icon: Camera,
            step: '02',
            title: 'Capture & Report',
            desc: 'Upload a photo and describe the issue.',
            color: 'text-purple-400',
            bg: 'bg-purple-900/30',
        },
        {
            icon: MapPin,
            step: '03',
            title: 'Pin Your Location',
            desc: 'Use GPS or drag the map to pinpoint.',
            color: 'text-red-400',
            bg: 'bg-red-900/30',
        },
        {
            icon: ListChecks,
            step: '04',
            title: 'Track Resolution',
            desc: 'Follow status from pending → resolved.',
            color: 'text-green-400',
            bg: 'bg-green-900/30',
        },
    ];

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) {
            toast.error('Geolocation not supported');
            return;
        }
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude: lat, longitude: lng } = pos.coords;
                setFlyTarget({ lat, lng });
                setUserLocation({ lat, lng, addressText: userLocation?.addressText || 'Your Location' });
                setIsLocating(false);
                toast.success('Map centered to your location!');
            },
            (err) => {
                setIsLocating(false);
                toast.error('Could not get location', { description: err.message });
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 space-y-6 pb-28">
                {/* Page header */}
                <div>
                    <h1 className="text-2xl font-bold text-foreground">
                        Welcome back, {userProfile.name.split(' ')[0]} 👋
                    </h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        {activeAlerts.length} active alert{activeAlerts.length !== 1 ? 's' : ''} in your area
                    </p>
                </div>

                {/* 1. Top Action Buttons — Two prominent side-by-side cards */}
                <div className="grid grid-cols-2 gap-3">
                    <Link to="/dashboard/report" className="block">
                        <Card className="bg-gradient-to-br from-red-900/40 to-red-800/20 border-red-800/50 hover:border-red-600/70 transition-all cursor-pointer group h-full">
                            <CardContent className="p-5 flex flex-col items-center justify-center text-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-red-900/50 flex items-center justify-center group-hover:bg-red-800/60 transition-colors">
                                    <ShieldAlert className="h-6 w-6 text-red-400" />
                                </div>
                                <p className="text-sm font-bold text-foreground">{t.reportBtn}</p>
                                <p className="text-xs text-muted-foreground">Capture & submit</p>
                            </CardContent>
                        </Card>
                    </Link>
                    <Link to="/dashboard/track-status" className="block">
                        <Card className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border-blue-800/50 hover:border-blue-600/70 transition-all cursor-pointer group h-full">
                            <CardContent className="p-5 flex flex-col items-center justify-center text-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-blue-900/50 flex items-center justify-center group-hover:bg-blue-800/60 transition-colors">
                                    <Clock className="h-6 w-6 text-blue-400" />
                                </div>
                                <p className="text-sm font-bold text-foreground">{t.trackBtn}</p>
                                <p className="text-xs text-muted-foreground">Follow updates</p>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {/* 2. Active Alerts */}
                <Card className="bg-card border-border shadow-sm">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-card-foreground flex items-center gap-2 text-base">
                            <AlertCircle className="h-4 w-4 text-orange-400" />
                            {t.activeAlerts}
                            <Badge className="bg-red-900/50 text-red-400 border-red-700 text-xs ml-auto">
                                {activeAlerts.length} Active
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {activeAlerts.length === 0 ? (
                            <p className="text-muted-foreground text-sm text-center py-4">
                                <CheckCircle2 className="h-6 w-6 mx-auto mb-2 text-green-600" />
                                No active alerts. Area is clear ✓
                            </p>
                        ) : (
                            activeAlerts.slice(0, 4).map((c) => (
                                <div
                                    key={c.id}
                                    className="flex items-start gap-3 p-3 bg-secondary/60 rounded-lg border border-border"
                                >
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse mt-1.5 shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-foreground truncate">{c.description}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {new Date(c.timestamp).toLocaleString()}
                                        </p>
                                    </div>
                                    <Badge className={`text-xs shrink-0 ${statusConfig[c.status].color}`}>
                                        {statusConfig[c.status].label}
                                    </Badge>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>

                {/* 3. Risk Map */}
                <Card className="bg-card border-border shadow-sm overflow-hidden">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-card-foreground flex items-center gap-2 text-base">
                                <MapPin className="h-4 w-4 text-red-400" />
                                {t.riskMap}
                            </CardTitle>
                            <Badge className="bg-red-900/50 text-red-400 border-red-700 text-xs">
                                {activeAlerts.length} Red Zone{activeAlerts.length !== 1 ? 's' : ''}
                            </Badge>
                        </div>
                        <CardDescription className="text-muted-foreground text-xs">
                            Click markers to see issue details
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="h-[340px] w-full">
                            <MapContainer
                                center={[11.6643, 78.1460]}
                                zoom={12}
                                style={{ height: '100%', width: '100%' }}
                                ref={mapRef}
                            >
                                <TileLayer
                                    attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                {activeAlerts.map((c) => (
                                    <CircleMarker
                                        key={c.id}
                                        center={[c.lat, c.lng]}
                                        radius={14}
                                        pathOptions={{
                                            color: '#ef4444',
                                            fillColor: '#ef4444',
                                            fillOpacity: 0.35,
                                            weight: 2,
                                        }}
                                    >
                                        <Popup>
                                            <div className="text-sm max-w-[180px]">
                                                <p className="font-semibold">{c.description.slice(0, 80)}</p>
                                                <p className="text-gray-500 mt-1 text-xs">
                                                    Status: <span className="capitalize font-medium">{c.status}</span>
                                                </p>
                                                {c.photoUrls && c.photoUrls.length > 0 && (
                                                    <img src={c.photoUrls[0]} alt="Issue" className="mt-2 rounded w-full h-20 object-cover" />
                                                )}
                                            </div>
                                        </Popup>
                                    </CircleMarker>
                                ))}
                                {flyTarget && <FlyToLocation lat={flyTarget.lat} lng={flyTarget.lng} />}
                            </MapContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* 4. Use My Location Button (below map) */}
                <div className="flex justify-center">
                    <Button
                        onClick={handleUseMyLocation}
                        disabled={isLocating}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 h-11 shadow-lg shadow-blue-900/40"
                    >
                        {isLocating ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Navigation className="mr-2 h-4 w-4" />
                        )}
                        {t.useMyLocation}
                    </Button>
                </div>

                {/* 5. How It Works */}
                <div>
                    <h2 className="text-lg font-bold text-foreground mb-4">{t.howItWorks}</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {howItWorksSteps.map((step, i) => (
                            <div
                                key={i}
                                className="bg-card border border-border rounded-2xl p-4 text-center hover:border-primary/30 transition-colors shadow-sm"
                            >
                                <div className="text-[10px] font-bold text-muted-foreground mb-2 tracking-widest">
                                    STEP {step.step}
                                </div>
                                <div className={`inline-flex items-center justify-center w-11 h-11 rounded-xl ${step.bg} mb-3`}>
                                    <step.icon className={`h-5 w-5 ${step.color}`} />
                                </div>
                                <p className="text-sm font-semibold text-foreground">{step.title}</p>
                                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 6. Live Civic Announcements */}
                <div>
                    <h2 className="text-lg font-bold text-foreground mb-4">
                        {language === 'tamil' ? 'குடிமக்கள் அறிவிப்புகள்' : 'Civic Announcements'}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {civicAnnouncements.map((ann) => (
                            <Card key={ann.id} className="bg-card border-border hover:border-primary/50 transition-colors shadow-sm">
                                <CardHeader className="p-4 pb-2">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-base text-card-foreground">{ann.title}</CardTitle>
                                        <Badge variant="outline" className="text-[10px] text-muted-foreground border-border bg-secondary shrink-0">
                                            {new Date(ann.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 pt-0">
                                    <p className="text-sm text-muted-foreground leading-relaxed">{ann.description}</p>
                                </CardContent>
                            </Card>
                        ))}
                        {civicAnnouncements.length === 0 && (
                            <div className="col-span-full text-center py-8 text-muted-foreground border border-dashed border-border rounded-xl">
                                No new announcements from local authorities.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
