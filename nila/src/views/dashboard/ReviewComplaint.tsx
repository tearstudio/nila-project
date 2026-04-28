import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/useAppStore';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle2, MapPin, Camera, FileEdit } from 'lucide-react';
import { ImageViewer } from '@/components/ImageViewer';

export default function ReviewComplaint() {
    const navigate = useNavigate();
    const { draftComplaint, submitComplaint, language, userProfile } = useAppStore();

    if (!draftComplaint) {
        navigate('/dashboard/report');
        return null;
    }

    const t = {
        title: language === 'tamil' ? 'உங்கள் புகாரை மதிப்பாய்வு செய்யுங்கள்' : 'Review Your Complaint',
        confirm: language === 'tamil' ? 'உறுதிப்படுத்தி சமர்ப்பிக்கவும்' : 'Confirm & Submit',
        edit: language === 'tamil' ? 'திருத்து' : 'Edit Details',
    };

    const handleConfirm = () => {
        const id = submitComplaint();
        if (id) {
            toast.success('Complaint Submitted!', {
                description: `Complaint ID: ${id} — Authorities have been notified.`,
                duration: 5000,
            });
            navigate('/dashboard/track-status');
        }
    };

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-5 pb-28">
                {/* Header */}
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-slate-400 hover:text-white hover:bg-slate-800"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-white">{t.title}</h1>
                        <p className="text-slate-400 text-sm">Please review before final submission</p>
                    </div>
                </div>

                {/* Confirmation card */}
                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base text-white">Complaint Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Reporter */}
                        <div className="flex items-center gap-3 p-3 bg-slate-800/60 rounded-lg">
                            <div className="flex items-center justify-center w-9 h-9 rounded-full bg-blue-900/40">
                                <span className="text-sm font-bold text-blue-400">
                                    {userProfile.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                </span>
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-white">{userProfile.name}</p>
                                <p className="text-xs text-slate-500">{userProfile.phone}</p>
                            </div>
                            <Badge className="ml-auto bg-green-900/40 text-green-400 border-green-700 text-xs">
                                Verified ✓
                            </Badge>
                        </div>

                        {/* Description */}
                        <div>
                            <p className="text-xs text-slate-500 uppercase tracking-widest mb-1.5">Description</p>
                            <div className="bg-slate-800/60 rounded-lg p-3 border border-slate-700/50">
                                <p className="text-sm text-slate-200 leading-relaxed">{draftComplaint.description}</p>
                            </div>
                        </div>

                        {/* Photo */}
                        {draftComplaint.photoUrls && draftComplaint.photoUrls.length > 0 && (
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                                    <Camera className="h-3 w-3" /> Photo Evidence
                                </p>
                                <ImageViewer images={draftComplaint.photoUrls} />
                            </div>
                        )}

                        {/* Location */}
                        <div>
                            <p className="text-xs text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> Location
                            </p>
                            <div className="bg-slate-800/60 rounded-lg p-3 border border-slate-700/50 flex items-center gap-3">
                                <MapPin className="h-4 w-4 text-red-400 shrink-0" />
                                <span className="text-sm text-slate-300">
                                    {(draftComplaint.lat ?? 11.6643).toFixed(5)}, {(draftComplaint.lng ?? 78.1460).toFixed(5)}
                                </span>
                            </div>
                        </div>

                        {/* Status preview */}
                        <div className="flex items-center justify-between p-3 bg-yellow-900/20 rounded-lg border border-yellow-800/40">
                            <div>
                                <p className="text-xs text-slate-400">Initial Status</p>
                                <p className="text-sm font-semibold text-yellow-400">Pending Review</p>
                            </div>
                            <Badge className="bg-yellow-900/50 text-yellow-400 border-yellow-700">Pending</Badge>
                        </div>
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                    <Button
                        variant="outline"
                        className="h-12 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                        onClick={() => navigate(-1)}
                    >
                        <FileEdit className="mr-2 h-4 w-4" />
                        {t.edit}
                    </Button>
                    <Button
                        className="h-12 bg-green-600 hover:bg-green-500 text-white font-semibold shadow-lg shadow-green-900/40"
                        onClick={handleConfirm}
                    >
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        {t.confirm}
                    </Button>
                </div>
            </div>
        </DashboardLayout>
    );
}
