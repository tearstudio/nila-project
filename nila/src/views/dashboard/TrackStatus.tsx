import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/useAppStore';
import {
    Clock,
    CheckCircle2,
    AlertCircle,
    FileText,
    Zap,
    User,
    ThumbsUp,
    MapPin
} from 'lucide-react';
import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Popup
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Complaint } from '@/store/useAppStore';
import { toast } from 'sonner';
import { ImageViewer } from '@/components/ImageViewer';

type StatusKey = 'Pending' | 'In Review' | 'Dispatched' | 'Resolved';

const statusConfig: Record<StatusKey, {
    label: string;
    color: string;
    icon: React.ElementType;
    dot: string;
    line: string;
}> = {
    'Pending': {
        label: 'Pending',
        color: 'bg-red-900/50 text-red-400 border-red-700',
        icon: AlertCircle,
        dot: 'bg-red-500',
        line: 'border-red-800',
    },
    'In Review': {
        label: 'In Review',
        color: 'bg-yellow-900/50 text-yellow-400 border-yellow-700',
        icon: Clock,
        dot: 'bg-yellow-500',
        line: 'border-yellow-800',
    },
    'Dispatched': {
        label: 'Dispatched',
        color: 'bg-blue-900/50 text-blue-400 border-blue-700',
        icon: Clock,
        dot: 'bg-blue-500',
        line: 'border-blue-800',
    },
    'Resolved': {
        label: 'Resolved',
        color: 'bg-green-900/50 text-green-400 border-green-700',
        icon: CheckCircle2,
        dot: 'bg-green-500',
        line: 'border-green-800',
    },
};

export default function TrackStatus() {
    const { complaints, userProfile, language, simulateAuthorityUpdate, workers, upvoteComplaint } = useAppStore();
    const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
    const [viewMode, setViewMode] = useState<'my-reports' | 'public-map'>('my-reports');

    const myComplaints = complaints.filter((c) => c.name === userProfile.name);

    const t = {
        title: language === 'tamil' ? 'புகார் நிலையை கண்காணி' : 'Track Your Complaints',
        noComplaints: language === 'tamil' ? 'புகார்கள் இல்லை' : 'No complaints found.',
    };

    const handleSimulate = () => {
        const hasPending = complaints.some((c) => c.status === 'Pending');
        if (!hasPending) {
            toast.info('No pending complaints to update.');
            return;
        }
        simulateAuthorityUpdate();
        toast.success('Authority Update Simulated!', {
            description: 'A pending complaint status was randomly changed.',
        });
    };

    const getCfg = (status: string) =>
        statusConfig[status as StatusKey] ?? statusConfig['Pending'];

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 space-y-5 pb-28">
                {/* Header */}
                <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                        <h1 className="text-2xl font-bold text-white">{t.title}</h1>
                        <p className="text-slate-400 text-sm mt-1">
                            {myComplaints.length} complaint{myComplaints.length !== 1 ? 's' : ''} submitted
                        </p>
                    </div>

                    {/* Simulate Authority Update (debug) */}
                    <Button
                        onClick={handleSimulate}
                        variant="outline"
                        size="sm"
                        className="border-amber-700 text-amber-400 hover:bg-amber-900/30 hover:text-amber-300 text-xs"
                    >
                        <Zap className="mr-1.5 h-3.5 w-3.5" />
                        Simulate Authority Update
                    </Button>
                </div>

                <div className="flex bg-slate-800 rounded-lg p-1 w-fit mt-4">
                    <button 
                        onClick={() => setViewMode('my-reports')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${viewMode === 'my-reports' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                    >
                        My Reports
                    </button>
                    <button 
                        onClick={() => setViewMode('public-map')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${viewMode === 'public-map' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                    >
                        <MapPin className="w-4 h-4" />
                        Public Map
                    </button>
                </div>

                {viewMode === 'my-reports' ? (
                    <>
                        {/* Legend */}
                        <div className="flex items-center gap-3 flex-wrap mt-2">
                            {(Object.entries(statusConfig) as [StatusKey, typeof statusConfig[StatusKey]][]).map(([key, cfg]) => (
                                <div key={key} className="flex items-center gap-1.5">
                                    <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                                    <span className="text-xs text-slate-400">{cfg.label}</span>
                                </div>
                            ))}
                        </div>

                        {myComplaints.length === 0 ? (
                            <div className="text-center py-16 space-y-3">
                                <FileText className="h-12 w-12 text-slate-700 mx-auto" />
                                <p className="text-slate-500">{t.noComplaints}</p>
                                <Button
                                    asChild
                                    size="sm"
                                    variant="outline"
                                    className="border-slate-700 text-slate-300"
                                >
                                    <a href="/dashboard/report">Submit your first complaint</a>
                                </Button>
                            </div>
                        ) : (
                            <div className="relative space-y-0 mt-6">
                                {myComplaints.map((complaint, index) => {
                                    const cfg = getCfg(complaint.status);
                                    const StatusIcon = cfg.icon;
                                    return (
                                        <div key={complaint.id} className="relative flex gap-4">
                                            {/* Timeline col */}
                                            <div className="flex flex-col items-center">
                                                <div className={`w-3.5 h-3.5 rounded-full ${cfg.dot} shrink-0 mt-5 z-10 ring-4 ring-slate-950`} />
                                                {index < myComplaints.length - 1 && (
                                            <div className={`w-0.5 flex-1 border-l-2 ${cfg.line} mt-1`} />
                                        )}
                                    </div>
                                    {/* Card */}
                                    <Card className="bg-slate-900 border-slate-800 flex-1 mb-4 hover:border-slate-700 transition-colors">
                                        <CardContent className="p-4">
                                            <div className="flex items-start justify-between gap-3 mb-3">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                        <code className="text-xs text-blue-400 bg-blue-900/20 px-2 py-0.5 rounded font-mono">
                                                            {complaint.id}
                                                        </code>
                                                        <Badge className={`text-xs shrink-0 ${cfg.color}`}>
                                                            <StatusIcon className="h-3 w-3 mr-1" />
                                                            {cfg.label}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-sm text-slate-200 line-clamp-2">
                                                        {complaint.description}
                                                    </p>
                                                    <p className="text-xs text-slate-500 mt-1.5">
                                                        {new Date(complaint.timestamp).toLocaleString()}
                                                    </p>
                                                </div>
                                                {complaint.photoUrls && complaint.photoUrls.length > 0 && (
                                                    <img
                                                        src={complaint.photoUrls[0]}
                                                        alt="Complaint"
                                                        className="w-14 h-14 rounded-lg object-cover border border-slate-700 shrink-0"
                                                    />
                                                )}
                                            </div>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white text-xs h-8"
                                                onClick={() => setSelectedComplaint(complaint)}
                                            >
                                                View Details
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </div>
                            );
                        })}
                    </div>
                )}
                </>
            ) : (
                <div className="h-[500px] w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-700 shadow-xl mt-4">
                    <MapContainer center={[11.6643, 78.1460]} zoom={13} style={{ height: '100%', width: '100%' }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        {complaints.filter(c => c.status !== 'Resolved').map(c => {
                            const hasUpvoted = c.upvotedBy.includes(userProfile.phone || '');
                            return (
                                <CircleMarker
                                    key={c.id}
                                    center={[c.lat, c.lng]}
                                    radius={10}
                                    pathOptions={{
                                        color: c.status === 'In Review' ? '#eab308' : '#ef4444',
                                        fillColor: c.status === 'In Review' ? '#eab308' : '#ef4444',
                                        fillOpacity: 0.5, weight: 2
                                    }}
                                >
                                    <Popup>
                                        <div className="w-48 p-1">
                                            <Badge className="text-[10px] mb-1.5" variant="outline">{c.category}</Badge>
                                            <p className="font-semibold text-slate-800 text-sm line-clamp-3">{c.description}</p>
                                            <div className="flex justify-between items-center mt-3">
                                                <span className="text-xs font-bold text-slate-500">{c.upvotes || 0} affected</span>
                                                <Button
                                                    size="sm"
                                                    variant={hasUpvoted ? "default" : "outline"}
                                                    className="h-7 text-xs px-2"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (!hasUpvoted) {
                                                            upvoteComplaint(c.id, userProfile.phone || '9876543210');
                                                            toast.success('You have upvoted this issue');
                                                        }
                                                    }}
                                                    disabled={hasUpvoted}
                                                >
                                                    <ThumbsUp className="w-3 h-3 mr-1" />
                                                    {hasUpvoted ? 'Upvoted' : 'Me Too 👍'}
                                                </Button>
                                            </div>
                                        </div>
                                    </Popup>
                                </CircleMarker>
                            )
                        })}
                    </MapContainer>
                </div>
            )}
            </div>

            {/* Details Dialog */}
            <Dialog open={!!selectedComplaint} onOpenChange={() => setSelectedComplaint(null)}>
                <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-white">Complaint Details</DialogTitle>
                    </DialogHeader>
                    {selectedComplaint && (() => {
                        const cfg = getCfg(selectedComplaint.status);
                        return (
                            <div className="space-y-4">
                                {/* ID + Status */}
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs text-slate-500 mb-1">Complaint ID</p>
                                        <code className="text-sm text-blue-400 bg-blue-900/20 px-2 py-1 rounded font-mono">
                                            {selectedComplaint.id}
                                        </code>
                                    </div>
                                    <Badge className={`${cfg.color} text-xs`}>
                                        {cfg.label}
                                    </Badge>
                                </div>

                                {/* Reporter */}
                                <div className="bg-slate-800/60 rounded-lg p-3">
                                    <p className="text-xs text-slate-500 mb-1">Reported By</p>
                                    <p className="text-sm font-semibold text-white">{selectedComplaint.name}</p>
                                </div>

                                {/* Description */}
                                <div className="bg-slate-800/60 rounded-lg p-3">
                                    <p className="text-xs text-slate-500 mb-1">Description</p>
                                    <p className="text-sm text-slate-200 leading-relaxed">{selectedComplaint.description}</p>
                                </div>

                                {/* Photo */}
                                {selectedComplaint.photoUrls && selectedComplaint.photoUrls.length > 0 && (
                                    <div>
                                        <p className="text-xs text-slate-500 mb-2">Photo Evidence</p>
                                        <ImageViewer images={selectedComplaint.photoUrls} />
                                    </div>
                                )}

                                {/* Assigned Worker (If any) */}
                                {selectedComplaint.assignedWorkerId && (() => {
                                    const worker = workers.find(w => w.id === selectedComplaint.assignedWorkerId);
                                    if (!worker) return null;
                                    return (
                                        <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-3 flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-blue-900/50 flex items-center justify-center shrink-0 border border-blue-700/50">
                                                <User className="h-5 w-5 text-blue-400" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-blue-400 font-medium mb-0.5">Assigned Technician</p>
                                                <p className="text-sm font-bold text-white leading-tight">{worker.name}</p>
                                                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{worker.id}</p>
                                            </div>
                                        </div>
                                    );
                                })()}

                                {/* Simplified Progress Stepper */}
                                <div className="bg-slate-800/60 rounded-lg p-4 mt-2 border border-slate-700">
                                    <p className="text-xs text-slate-500 mb-4 font-semibold uppercase tracking-wider">Progress Tracking</p>
                                    <div className="relative">
                                        <div className="absolute left-[11px] top-3 bottom-4 w-[2px] bg-slate-700"></div>
                                        <div className="space-y-5">
                                            {['Pending', 'In Review', 'Dispatched', 'Resolved'].map((stepStatus, idx) => {
                                                const steps = ['Pending', 'In Review', 'Dispatched', 'Resolved'];
                                                const currentStepIdx = steps.indexOf(selectedComplaint.status);
                                                const isCompleted = currentStepIdx >= idx;
                                                // Find the first occurrence of this status in the log, falling back to the single timestamp for 'Pending' if log is missing
                                                const log = selectedComplaint.activityLog?.find(l => l.status === stepStatus);
                                                const displayTime = log?.timestamp || (stepStatus === 'Pending' ? selectedComplaint.timestamp : null);
                                                const stepLabel = stepStatus === 'Pending' ? 'Submitted' : stepStatus === 'In Review' ? 'In Review' : stepStatus === 'Dispatched' ? 'Dispatched' : 'Resolved';
                                                
                                                return (
                                                    <div key={stepStatus} className="relative pl-8 flex items-start">
                                                        <div className={`absolute left-0 top-0.5 w-[24px] h-[24px] rounded-full flex items-center justify-center border-4 border-slate-900 z-10 transition-colors ${isCompleted ? 'bg-primary' : 'bg-slate-700'}`}>
                                                            {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5 text-white" /> : <div className="w-2 h-2 rounded-full bg-slate-500" />}
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <p className={`text-sm font-medium ${isCompleted ? 'text-white' : 'text-slate-500'}`}>{stepLabel}</p>
                                                            {isCompleted && displayTime && (
                                                                <p className="text-xs text-slate-400 mt-0.5">{new Date(displayTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</p>
                                                            )}
                                                            {!isCompleted && (
                                                                <p className="text-xs text-slate-600 mt-0.5 italic">Pending</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Location & Time */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-slate-800/60 rounded-lg p-3">
                                        <p className="text-xs text-slate-500 mb-1">Location</p>
                                        <p className="text-xs text-slate-300 font-mono">
                                            {selectedComplaint.lat.toFixed(4)}, {selectedComplaint.lng.toFixed(4)}
                                        </p>
                                    </div>
                                    <div className="bg-slate-800/60 rounded-lg p-3">
                                        <p className="text-xs text-slate-500 mb-1">Submitted</p>
                                        <p className="text-xs text-slate-300">
                                            {new Date(selectedComplaint.timestamp).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })()}
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
