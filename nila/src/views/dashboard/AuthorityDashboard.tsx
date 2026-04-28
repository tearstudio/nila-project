import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Activity, AlertTriangle, CheckCircle2, Clock, Loader2, Navigation, Download } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getCategoryBadgeStyle, getPriorityBadgeStyle } from '@/utils/complaintAnalyzer';
import type { ComplaintCategory } from '@/utils/complaintAnalyzer';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { toast } from 'sonner';
import L from 'leaflet';
import { AuthorityStatistics } from './AuthorityStatistics';

const FlyToLocation = ({ lat, lng }: { lat: number; lng: number }) => {
    const map = useMap();
    map.flyTo([lat, lng], 15, { duration: 1.5 });
    return null;
};

export default function AuthorityDashboard() {
    const navigate = useNavigate();
    const { complaints, userPhone, civicAnnouncements, setUserLocation, userLocation } = useAppStore();
    const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number } | null>(null);
    const [isLocating, setIsLocating] = useState(false);
    const [filterCategory, setFilterCategory] = useState<ComplaintCategory | 'All'>('All');
    const [sortBy, setSortBy] = useState<'Priority' | 'Upvotes'>('Priority');
    const mapRef = useRef<L.Map | null>(null);

    const activeCount = complaints.filter((i) => i.status !== 'Resolved').length;
    const pendingCount = complaints.filter((i) => i.status === 'Pending').length;
    const resolvedCount = complaints.filter((i) => i.status === 'Resolved').length;

    const priorityWeights = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
    
    const filteredComplaints = complaints
        .filter(c => filterCategory === 'All' || c.category === filterCategory)
        .sort((a, b) => {
            if (sortBy === 'Upvotes') {
                const uA = a.upvotes || 0;
                const uB = b.upvotes || 0;
                if (uB !== uA) return uB - uA;
                return priorityWeights[b.priority] - priorityWeights[a.priority];
            }
            return priorityWeights[b.priority] - priorityWeights[a.priority];
        });

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) {
            toast.error('Geolocation not supported');
            return;
        }
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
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

    const handleExport = () => {
        const headers = ["ID", "Description", "Category", "Priority", "Status", "Location (Lat/Lng)", "Reporter Name", "Date Submitted", "Date Resolved"];
        
        const rows = filteredComplaints.map(c => {
            const loc = `${c.lat.toFixed(6)} / ${c.lng.toFixed(6)}`;
            const resolvedActivity = c.activityLog.find(a => a.status === 'Resolved');
            const dateResolved = resolvedActivity ? new Date(resolvedActivity.timestamp).toLocaleString() : '';
            return [
                c.id,
                `"${c.description.replace(/"/g, '""')}"`,
                c.category,
                c.priority,
                c.status,
                `"${loc}"`,
                `"${c.name}"`,
                new Date(c.timestamp).toLocaleString(),
                dateResolved
            ].join(',');
        });
        
        const csvContent = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const dateStr = new Date().toISOString().split('T')[0];
        link.setAttribute('download', `complaints_export_${dateStr}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Export downloaded successfully');
    };

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 space-y-6 pb-28">
                {/* Header */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Authority Command Center</h1>
                        <p className="text-muted-foreground text-sm">Officer ID: {userPhone}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm" onClick={handleExport} className="h-9 gap-2">
                            <Download className="h-4 w-4" /> Export CSV
                        </Button>
                        <div className="flex items-center gap-2 bg-green-900/30 border border-green-700/40 rounded-full px-3 py-1.5 hidden sm:flex">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            <span className="text-green-400 text-sm font-medium">System Online</span>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Incidents', value: complaints.length, icon: AlertTriangle, color: 'text-red-400', border: 'border-red-900/50' },
                        { label: 'Active', value: activeCount, icon: Activity, color: 'text-orange-400', border: 'border-orange-900/50' },
                        { label: 'Pending', value: pendingCount, icon: Clock, color: 'text-yellow-400', border: 'border-yellow-900/50' },
                        { label: 'Resolved', value: resolvedCount, icon: CheckCircle2, color: 'text-green-400', border: 'border-green-900/50' },
                    ].map(({ label, value, icon: Icon, color, border }) => (
                        <Card key={label} className={`bg-card border-border border-t-2 ${border} shadow-sm`}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2 pt-4 px-4">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
                                <Icon className={`h-4 w-4 ${color}`} />
                            </CardHeader>
                            <CardContent className="px-4 pb-4">
                                <p className={`text-3xl font-black ${color}`}>{value}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Recent Reports / Dispatch Table */}
                <Card className="bg-card border-border shadow-sm">
                    <CardHeader className="pb-3 border-b border-border mb-4">
                            <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-3 flex-wrap">
                                <div>
                                    <CardTitle className="text-card-foreground">Incident Dispatch Queue</CardTitle>
                                    <CardDescription className="text-muted-foreground mt-1.5">
                                        Manage and update statuses of reported incidents
                                    </CardDescription>
                                </div>
                                <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
                                    <select
                                        className="bg-secondary border border-border text-foreground text-sm rounded-md px-3 py-2 min-w-[140px] focus:outline-none focus:ring-1 focus:ring-primary"
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as 'Priority' | 'Upvotes')}
                                    >
                                        <option value="Priority">Sort by Priority</option>
                                        <option value="Upvotes">Sort by Upvotes</option>
                                    </select>
                                    <select
                                        className="bg-secondary border border-border text-foreground text-sm rounded-md px-3 py-2 min-w-[140px] focus:outline-none focus:ring-1 focus:ring-primary"
                                        value={filterCategory}
                                        onChange={(e) => setFilterCategory(e.target.value as ComplaintCategory | 'All')}
                                    >
                                        <option value="All">All Categories</option>
                                        <option value="Road">Road</option>
                                        <option value="Flooding">Flooding</option>
                                        <option value="Electricity">Electricity</option>
                                        <option value="Sanitation">Sanitation</option>
                                        <option value="Water Supply">Water Supply</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-border text-left">
                                            <th className="px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">ID</th>
                                            <th className="px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Priority</th>
                                            <th className="px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Category</th>
                                            <th className="px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</th>
                                            <th className="px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Upvotes</th>
                                            <th className="px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Time</th>
                                            <th className="px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                                            <th className="px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Action</th>
                                        </tr>
                                    </thead>
                                <tbody className="divide-y divide-border">
                                    {filteredComplaints.map((issue) => {
                                        let cfg = { label: 'Pending', cls: 'bg-red-900/50 text-red-400 border-red-700' };
                                        if (issue.status === 'In Review') cfg = { label: 'In Progress', cls: 'bg-yellow-900/50 text-yellow-400 border-yellow-700' };
                                        if (issue.status === 'Resolved') cfg = { label: 'Resolved', cls: 'bg-green-900/50 text-green-400 border-green-700' };

                                        return (
                                            <tr key={issue.id} className="hover:bg-accent/50 transition-colors cursor-pointer" onClick={() => navigate(`/dashboard/authority/complaint/${issue.id}`)}>
                                                <td className="px-3 py-3 font-mono text-muted-foreground text-xs whitespace-nowrap">
                                                    {issue.isAnonymous && <span className="mr-1" title="Anonymous">🎭</span>}
                                                    {issue.id.slice(-6)}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <Badge className={`text-[10px] sm:text-xs whitespace-nowrap ${getPriorityBadgeStyle(issue.priority)}`}>
                                                        {issue.priority === 'Critical' ? '🔴 Critical' : issue.priority === 'High' ? '🟠 High' : issue.priority === 'Medium' ? '🟡 Medium' : '🟢 Low'}
                                                    </Badge>
                                                </td>
                                                <td className="px-3 py-3">
                                                    <Badge className={`text-[10px] sm:text-xs whitespace-nowrap ${getCategoryBadgeStyle(issue.category)}`}>
                                                        {issue.category}
                                                    </Badge>
                                                </td>
                                                <td className="px-3 py-3 text-foreground max-w-[200px]">
                                                    <p className="truncate">{issue.description}</p>
                                                    {issue.photoUrls && issue.photoUrls.length > 0 && (
                                                        <img src={issue.photoUrls[0]} alt="Evidence" className="mt-1 w-10 h-10 rounded object-cover border border-border" />
                                                    )}
                                                </td>
                                                <td className="px-3 py-3 text-xs font-medium text-muted-foreground">
                                                    {issue.upvotes || 0}
                                                </td>
                                                <td className="px-3 py-3 text-muted-foreground text-xs hidden md:table-cell whitespace-nowrap">
                                                    {new Date(issue.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <Badge className={`text-xs whitespace-nowrap ${cfg.cls}`}>{cfg.label}</Badge>
                                                </td>
                                                <td className="px-3 py-3">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-xs h-7 border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                                                        onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/authority/complaint/${issue.id}`); }}
                                                    >
                                                        Manage
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Statistics Dashboard */}
                <div>
                    <h2 className="text-lg font-bold text-foreground mb-4">Statistics Dashboard</h2>
                    <AuthorityStatistics />
                </div>

                {/* Authority Risk Map */}
                <Card className="bg-card border-border shadow-sm overflow-hidden">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-card-foreground">Incident Overview Map</CardTitle>
                        <CardDescription className="text-muted-foreground">Real-time view of all reported incident locations</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="h-[300px]">
                            <MapContainer center={[11.6643, 78.1460]} zoom={12} style={{ height: '100%', width: '100%' }} ref={mapRef}>
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                {complaints.map((issue) => (
                                    <CircleMarker
                                        key={issue.id}
                                        center={[issue.lat, issue.lng]}
                                        radius={12}
                                        pathOptions={{
                                            color: issue.status === 'Resolved' ? '#22c55e' : issue.status === 'In Review' ? '#eab308' : '#ef4444',
                                            fillColor: issue.status === 'Resolved' ? '#22c55e' : issue.status === 'In Review' ? '#eab308' : '#ef4444',
                                            fillOpacity: 0.4,
                                            weight: 2,
                                        }}
                                    >
                                        <Popup>
                                            <div className="text-xs max-w-[160px]">
                                                <p className="font-bold capitalize">{issue.status}</p>
                                                <p className="mt-1">{issue.description.slice(0, 80)}</p>
                                            </div>
                                        </Popup>
                                    </CircleMarker>
                                ))}
                                {flyTarget && <FlyToLocation lat={flyTarget.lat} lng={flyTarget.lng} />}
                            </MapContainer>
                        </div>
                        <div className="flex items-center gap-4 px-4 py-2 text-xs text-muted-foreground bg-secondary/80 border-t border-border">
                            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500 inline-block" /> Pending</span>
                            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-500 inline-block" /> In Progress</span>
                            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500 inline-block" /> Resolved</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Use My Location */}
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
                        Use My Location
                    </Button>
                </div>

                {/* Live Civic Announcements */}
                <div>
                    <h2 className="text-lg font-bold text-foreground mb-4">Civic Announcements</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {civicAnnouncements.map((ann) => (
                            <Card key={ann.id} className="bg-card border-border hover:border-primary/50 transition-colors shadow-sm">
                                <CardHeader className="p-4 pb-2">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-base text-card-foreground">{ann.title}</CardTitle>
                                        <Badge variant="outline" className="text-[10px] text-muted-foreground border-border bg-secondary shrink-0">
                                            {ann.date}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 pt-0">
                                    <p className="text-sm text-muted-foreground leading-relaxed">{ann.description}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
