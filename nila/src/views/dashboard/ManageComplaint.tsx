import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAppStore } from '@/store/useAppStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Clock, Activity, CheckCircle2, User, MapPin, Calendar, Camera, Phone, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { ImageViewer } from '@/components/ImageViewer';

export default function ManageComplaint() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { complaints, updateComplaintStatus, updateComplaintPriority, workers, assignWorkerToComplaint } = useAppStore();
    const [isUpdating, setIsUpdating] = useState(false);
    const [remark, setRemark] = useState('');

    const complaint = complaints.find((c) => c.id === id);

    // Redirect if invalid ID
    useEffect(() => {
        if (!complaint) {
            toast.error("Complaint not found.");
            navigate('/dashboard/authority');
        }
    }, [complaint, navigate]);

    if (!complaint) return null;

    const handleStatusChange = (newStatus: 'Pending' | 'In Review' | 'Dispatched' | 'Resolved') => {
        if (complaint.status === newStatus) return;
        setIsUpdating(true);
        // Simulate network delay
        setTimeout(() => {
            updateComplaintStatus(complaint.id, newStatus, remark.trim() || undefined);
            toast.success(`Status updated to ${newStatus.replace('-', ' ')}`);
            setIsUpdating(false);
            setRemark('');
            navigate('/dashboard/authority');
        }, 600);
    };

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6 pb-28">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Button
                        variant="ghost"
                        className="text-slate-400 hover:text-white hover:bg-slate-800 -ml-2"
                        onClick={() => navigate('/dashboard/authority')}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Queue
                    </Button>
                    <code className="text-sm font-mono text-blue-400 bg-blue-900/30 px-3 py-1 rounded-md border border-blue-800/50">
                        {complaint.id}
                    </code>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Col: Details & Evidence */}
                    <div className="space-y-6">
                        <Card className="bg-slate-900 border-slate-800 overflow-hidden">
                            <CardContent className="p-0">
                                {/* Photo Evidence */}
                                <div className="bg-slate-950 p-4 relative min-h-[12rem]">
                                    {complaint.photoUrls && complaint.photoUrls.length > 0 ? (
                                        <ImageViewer images={complaint.photoUrls} />
                                    ) : (
                                        <div className="h-48 flex flex-col items-center justify-center text-center text-slate-500">
                                            <Camera className="h-10 w-10 mx-auto mb-2 opacity-20" />
                                            <p className="text-sm">No photo evidence provided</p>
                                        </div>
                                    )}
                                    <div className="absolute top-4 right-4">
                                        {complaint.status === 'Pending' && <Badge className="bg-red-900/80 text-red-100 border-red-700 shadow-xl backdrop-blur-sm">Pending</Badge>}
                                        {complaint.status === 'In Review' && <Badge className="bg-yellow-900/80 text-yellow-100 border-yellow-700 shadow-xl backdrop-blur-sm">In Review</Badge>}
                                        {complaint.status === 'Dispatched' && <Badge className="bg-blue-900/80 text-blue-100 border-blue-700 shadow-xl backdrop-blur-sm">Dispatched</Badge>}
                                        {complaint.status === 'Resolved' && <Badge className="bg-green-900/80 text-green-100 border-green-700 shadow-xl backdrop-blur-sm">Resolved</Badge>}
                                    </div>
                                </div>

                                {/* Details */}
                                <div className="p-6 space-y-6">
                                    <div>
                                        <h3 className="text-lg font-semibold text-white mb-2">Issue Description</h3>
                                        <p className="text-slate-300 leading-relaxed bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                            {complaint.description}
                                        </p>
                                    </div>

                                    {/* Reporter Details Section */}
                                    <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-5 mt-6">
                                        <h3 className="text-sm font-semibold text-white mb-4 border-b border-slate-700/50 pb-3 flex items-center justify-between">
                                            Reporter Details
                                            <Badge className="bg-slate-900/50 text-slate-300 hover:bg-slate-900 border-slate-700">Source: {complaint.isAnonymous ? 'Anonymous' : 'Citizen'}</Badge>
                                        </h3>
                                        <div className="grid grid-cols-2 gap-y-5 gap-x-4">
                                            <div>
                                                <p className="text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Reporter Name</p>
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700/50">
                                                        <User className="h-4 w-4 text-slate-400" />
                                                    </div>
                                                    <span className="text-sm font-semibold text-white">{complaint.isAnonymous ? '🎭 Anonymous' : complaint.name}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Phone Number</p>
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-full bg-blue-900/20 flex items-center justify-center shrink-0 border border-blue-900/50">
                                                        <Phone className="h-4 w-4 text-blue-400" />
                                                    </div>
                                                    {complaint.isAnonymous ? (
                                                        <span className="text-sm font-medium text-slate-500 italic">Hidden</span>
                                                    ) : (
                                                        <a href={`tel:${complaint.phone || ''}`} className="text-sm font-medium text-blue-400 hover:text-blue-300 hover:underline">
                                                            {complaint.phone || 'Not Provided'}
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Date Logged</p>
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700/50">
                                                        <Calendar className="h-4 w-4 text-slate-400" />
                                                    </div>
                                                    <span className="text-sm font-medium text-slate-200">
                                                        {new Date(complaint.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </span>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Map Location</p>
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-full bg-emerald-900/20 flex items-center justify-center shrink-0 border border-emerald-900/50">
                                                        <MapPin className="h-4 w-4 text-emerald-400" />
                                                    </div>
                                                    <a 
                                                        href={`https://www.google.com/maps?q=${complaint.lat},${complaint.lng}`}
                                                        target="_blank" 
                                                        rel="noopener noreferrer" 
                                                        className="text-sm font-medium text-emerald-400 hover:text-emerald-300 hover:underline inline-flex items-center gap-1.5 group"
                                                    >
                                                        Google Map <ExternalLink className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Activity Log Timeline */}
                                    <div className="mt-8 border-t border-slate-800 pt-6">
                                        <h3 className="text-lg font-semibold text-white mb-4">Activity Log</h3>
                                        <div className="relative border-l border-slate-800 ml-3 space-y-6">
                                            {complaint.activityLog.map((log) => {
                                                const Icon = log.status === 'Pending' ? Clock : log.status === 'In Review' ? Activity : log.status === 'Dispatched' ? Activity : CheckCircle2;
                                                const colorClass = log.status === 'Pending' ? 'text-red-400 bg-red-900/50' : log.status === 'In Review' ? 'text-yellow-400 bg-yellow-900/50' : log.status === 'Dispatched' ? 'text-blue-400 bg-blue-900/50' : 'text-green-400 bg-green-900/50';
                                                
                                                return (
                                                    <div key={log.id} className="relative pl-6">
                                                        <div className={`absolute -left-3.5 top-0 w-7 h-7 rounded-full flex items-center justify-center border border-slate-800 ring-4 ring-slate-900 ${colorClass}`}>
                                                            <Icon className="w-3.5 h-3.5" />
                                                        </div>
                                                        <div className="bg-slate-800/40 rounded-lg p-3 border border-slate-700/50">
                                                            <div className="flex justify-between items-start mb-1">
                                                                <p className="text-sm font-semibold text-white">{log.actor}</p>
                                                                <p className="text-xs text-slate-500">
                                                                    {new Date(log.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                                </p>
                                                            </div>
                                                            <p className="text-sm text-slate-300">{log.note}</p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Col: Map & Actions */}
                    <div className="space-y-6">
                        {/* Location Map */}
                        <Card className="bg-slate-900 border-slate-800 overflow-hidden">
                            <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-slate-400" />
                                <h3 className="text-sm font-semibold text-white">Incident Location</h3>
                            </div>
                            <CardContent className="p-0 h-[260px] relative z-0 bg-slate-950">
                                <iframe 
                                    width="100%" 
                                    height="100%" 
                                    frameBorder="0"
                                    style={{ border: 0 }}
                                    src={`https://maps.google.com/maps?q=${complaint.lat},${complaint.lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                                    allowFullScreen
                                    title="Google Map preview of incident location"
                                ></iframe>
                            </CardContent>
                            <div className="p-4 bg-slate-800/30 flex flex-col gap-3 text-sm text-slate-300">
                                <div className="flex justify-between items-center pb-2 border-b border-slate-700/50">
                                    <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" /> Coordinates</span>
                                    <span className="font-mono bg-slate-900 px-2 py-1 rounded text-slate-200 border border-slate-700">{complaint.lat.toFixed(6)}, {complaint.lng.toFixed(6)}</span>
                                </div>
                                <Button 
                                    variant="outline" 
                                    className="w-full bg-slate-900 border-slate-700 hover:bg-slate-800 hover:text-white transition-all group"
                                    onClick={() => window.open(`https://www.google.com/maps?q=${complaint.lat},${complaint.lng}`, '_blank')}
                                >
                                    <MapPin className="h-4 w-4 mr-2 group-hover:-translate-y-0.5 transition-transform text-emerald-400" /> 
                                    Open in Google Maps
                                </Button>
                            </div>
                        </Card>

                        {/* Priority Override Panel */}
                        <Card className="bg-slate-900 border-slate-800 border-t-2 border-t-orange-500">
                            <div className="p-4 border-b border-slate-800">
                                <h3 className="text-sm font-semibold text-white">Priority Management</h3>
                            </div>
                            <CardContent className="p-4">
                                <select
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-orange-500"
                                    value={complaint.priority}
                                    onChange={(e) => {
                                        updateComplaintPriority(complaint.id, e.target.value as any);
                                        toast.success('Priority overridden manually');
                                    }}
                                    disabled={isUpdating}
                                >
                                    <option value="Critical">🔴 Critical</option>
                                    <option value="High">🟠 High</option>
                                    <option value="Medium">🟡 Medium</option>
                                    <option value="Low">🟢 Low</option>
                                </select>
                            </CardContent>
                        </Card>

                        {/* Worker Assignment Panel */}
                        <Card className="bg-slate-900 border-slate-800 border-t-2 border-t-purple-500">
                            <div className="p-4 border-b border-slate-800">
                                <h3 className="text-sm font-semibold text-white">Worker Assignment</h3>
                                <p className="text-xs text-slate-500 mt-1">Assign a field technician to handle this incident.</p>
                            </div>
                            <CardContent className="p-4">
                                <div className="space-y-3">
                                    <label className="text-xs font-medium text-slate-300">Select Technician</label>
                                    <select
                                        className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                                        value={complaint.assignedWorkerId || ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val) {
                                                assignWorkerToComplaint(complaint.id, val);
                                                toast.success('Worker assigned successfully');
                                            }
                                        }}
                                        disabled={isUpdating || complaint.status === 'Resolved'}
                                    >
                                        <option value="" disabled>-- Unassigned --</option>
                                        {workers.map(w => (
                                            <option key={w.id} value={w.id}>{w.name} ({w.id})</option>
                                        ))}
                                    </select>

                                    {complaint.assignedWorkerId && (
                                        <div className="mt-3 bg-purple-900/20 border border-purple-800/50 rounded-lg p-3 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-purple-900/50 flex items-center justify-center shrink-0">
                                                <User className="h-4 w-4 text-purple-400" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-400">Currently Assigned to</p>
                                                <p className="text-sm font-semibold text-purple-300">
                                                    {workers.find(w => w.id === complaint.assignedWorkerId)?.name || 'Unknown'}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Action Panel */}
                        <Card className="bg-slate-900 border-slate-800 border-t-2 border-t-blue-500">
                            <div className="p-4 border-b border-slate-800">
                                <h3 className="text-sm font-semibold text-white">Status Management</h3>
                                <p className="text-xs text-slate-500 mt-1">Update the resolution state of this incident. Changes are visible to the citizen immediately.</p>
                            </div>
                            <CardContent className="p-4 flex flex-col gap-3">
                                <Button
                                    disabled={isUpdating || complaint.status === 'In Review' || complaint.status === 'Dispatched' || complaint.status === 'Resolved'}
                                    onClick={() => handleStatusChange('In Review')}
                                    className={`justify-start h-12 transition-all ${complaint.status === 'In Review' || complaint.status === 'Dispatched' || complaint.status === 'Resolved'
                                        ? 'bg-yellow-900/20 text-yellow-500 border border-yellow-900/50 cursor-default opacity-50'
                                        : 'bg-yellow-600 hover:bg-yellow-500 text-white shadow-lg shadow-yellow-900/20'
                                        }`}
                                >
                                    <Activity className="mr-3 h-5 w-5" />
                                    Mark In Review
                                </Button>

                                <Button
                                    disabled={isUpdating || complaint.status === 'Pending' || complaint.status === 'Dispatched' || complaint.status === 'Resolved'}
                                    onClick={() => handleStatusChange('Dispatched')}
                                    className={`justify-start h-12 transition-all ${complaint.status === 'Pending' || complaint.status === 'Dispatched' || complaint.status === 'Resolved'
                                        ? 'bg-blue-900/20 text-blue-500 border border-blue-900/50 cursor-default opacity-50'
                                        : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'
                                        }`}
                                >
                                    <Activity className="mr-3 h-5 w-5" />
                                    Dispatch
                                </Button>

                                <Button
                                    disabled={isUpdating || complaint.status === 'Pending' || complaint.status === 'In Review' || complaint.status === 'Resolved'}
                                    onClick={() => handleStatusChange('Resolved')}
                                    className={`justify-start h-12 transition-all ${complaint.status === 'Pending' || complaint.status === 'In Review' || complaint.status === 'Resolved'
                                        ? 'bg-green-900/20 text-green-500 border border-green-900/50 cursor-default opacity-50'
                                        : 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/20'
                                        }`}
                                >
                                    <CheckCircle2 className="mr-3 h-5 w-5" />
                                    Resolve
                                </Button>
                            </CardContent>
                            <div className="px-4 pb-4">
                                <label className="text-xs font-medium text-slate-300 mb-2 block">Add Remark (optional)</label>
                                <textarea
                                    className="w-full bg-slate-800 border border-slate-700/50 rounded-lg p-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all resize-none placeholder-slate-500"
                                    rows={3}
                                    placeholder="e.g. Technician dispatched, ETA 2 days..."
                                    value={remark}
                                    onChange={(e) => setRemark(e.target.value)}
                                    disabled={isUpdating}
                                />
                                <p className="text-[10px] text-slate-500 mt-1.5 flex items-center gap-1.5">
                                    <Clock className="w-3 h-3" /> Note will be visible to the citizen
                                </p>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
