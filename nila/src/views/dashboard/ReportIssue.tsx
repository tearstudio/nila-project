import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppStore } from '@/store/useAppStore';
import { toast } from 'sonner';
import { Loader2, MapPin, Camera, Navigation, ArrowLeft } from 'lucide-react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { LatLng } from 'leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SpeechInputButton } from '@/components/SpeechInputButton';
import { ImageViewer } from '@/components/ImageViewer';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { analyzeCategory, analyzePriority, getCategoryBadgeStyle, getPriorityBadgeStyle } from '@/utils/complaintAnalyzer';
import { useComplaintContext } from '@/context/ComplaintContext';

function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Marker.prototype.options.icon = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

const DEFAULT_LAT = 11.6643;
const DEFAULT_LNG = 78.1460;

const LocationPicker = ({
    position,
}: {
    position: LatLng;
}) => {
    return <Marker position={position} />;
};

export default function ReportIssue() {
    const navigate = useNavigate();
    const { language, setDraftComplaint, draftComplaint, complaints } = useAppStore();
    const { setComplaintData } = useComplaintContext();
    const [description, setDescription] = useState(draftComplaint?.description || '');
    const [position, setPosition] = useState<LatLng>(
        new LatLng(draftComplaint?.lat || DEFAULT_LAT, draftComplaint?.lng || DEFAULT_LNG)
    );
    const [photoUrls, setPhotoUrls] = useState<string[]>(draftComplaint?.photoUrls || []);
    const [isLocating, setIsLocating] = useState(false);
    const [isAnonymous, setIsAnonymous] = useState(draftComplaint?.isAnonymous || false);
    const [duplicateWarning, setDuplicateWarning] = useState<any>(null);
    const mapRef = useRef<L.Map | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Update local description if draft changes (e.g. from Quick Report FAB)
    useEffect(() => {
        if (draftComplaint?.description) {
            setDescription(draftComplaint.description);
        }
        if (draftComplaint?.photoUrls) {
            setPhotoUrls(draftComplaint.photoUrls || []);
        }
    }, [draftComplaint]);
    
    const t = {
        title: language === 'tamil' ? 'சிக்கலை புகாரளி' : 'Report an Issue',
        descLabel: language === 'tamil' ? 'விளக்கம்' : 'Description',
        descPlaceholder: language === 'tamil'
            ? 'சிக்கல் பற்றி விவரிக்கவும்...'
            : 'Describe the emergency or issue in detail...',
        photoLabel: language === 'tamil' ? 'புகைப்படம் (விரும்பினால்)' : 'Photo Evidence (optional)',
        locationLabel: language === 'tamil' ? 'இடம் குறிப்பிடவும்' : 'Pinpoint Location',
        myLocation: language === 'tamil' ? 'என் இடத்தை பயன்படுத்து' : 'Use My Real Location',
        submit: language === 'tamil' ? 'அடுத்த படி' : 'Submit & Review',
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        
        const allowedFiles = files.slice(0, 5 - photoUrls.length);
        const newUrls = allowedFiles.map(file => URL.createObjectURL(file));
        
        setPhotoUrls(prev => [...prev, ...newUrls]);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleRemovePhoto = (index: number) => {
        setPhotoUrls(prev => prev.filter((_, i) => i !== index));
    };

    const handleGetLocation = useCallback((isAuto: boolean = false) => {
        if (!navigator.geolocation) {
            if (!isAuto) toast.error('Geolocation not supported');
            return;
        }
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const latlng = new LatLng(pos.coords.latitude, pos.coords.longitude);
                setPosition(latlng);
                mapRef.current?.flyTo(latlng, 15, { duration: 1.5 });
                setIsLocating(false);
                if (isAuto) {
                    toast.success('📍 Location detected automatically');
                } else {
                    toast.success('Location acquired!', { description: `${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}` });
                }
            },
            (err) => {
                setIsLocating(false);
                if (!isAuto) toast.error('Location error', { description: err.message });
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }, []);

    // Auto-location on mount
    useEffect(() => {
        handleGetLocation(true);
    }, [handleGetLocation]);

    const proceedToReview = () => {
        const desc = description.trim();
        setDraftComplaint({
            description: desc,
            lat: position.lat,
            lng: position.lng,
            photoUrls,
            isAnonymous
        });
        setComplaintData({
            description: desc,
            photoUrl: photoUrls[0] || '',
            coordinates: [position.lat, position.lng],
            category: analyzeCategory(desc),
            priority: analyzePriority(desc),
            isAnonymous
        });
        navigate('/dashboard/review-complaint');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description.trim()) {
            toast.error('Description required', { description: 'Please describe the issue.' });
            return;
        }

        if (!duplicateWarning) {
            const category = analyzeCategory(description);
            const isDuplicate = complaints.find(c => {
                if (c.status === 'Resolved') return false;
                if (c.category !== category) return false;
                const dist = getDistanceInMeters(position.lat, position.lng, c.lat, c.lng);
                return dist < 100;
            });

            if (isDuplicate) {
                setDuplicateWarning(isDuplicate);
                return;
            }
        }

        proceedToReview();
    };

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-5 pb-28">
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:bg-accent"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
                        <p className="text-muted-foreground text-sm">
                            {language === 'tamil'
                                ? 'விரைவில் அதிகாரிகளுக்கு அனுப்பப்படும்'
                                : 'Your report will be reviewed before submission.'}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Description */}
                    <Card className="bg-card border-border shadow-sm">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base text-foreground">{t.descLabel}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="relative group">
                                <textarea
                                    className="w-full min-h-[140px] bg-secondary border border-border rounded-lg p-3 pb-12 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none text-sm transition-all shadow-inner"
                                    placeholder={t.descPlaceholder}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    maxLength={500}
                                />
                                <div className="absolute right-2 bottom-2 z-10">
                                    <SpeechInputButton
                                        language={language as any}
                                        onTranscript={(text: string) => {
                                            setDescription((prev: string) => {
                                                const separator = prev && !prev.endsWith(' ') ? ' ' : '';
                                                const newText = prev + separator + text;
                                                return newText.slice(0, 500);
                                            });
                                            toast.success(language === 'tamil' ? 'குரல் உள்ளீடு சேர்க்கப்பட்டது' : 'Voice input appended');
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-between items-start mt-2">
                                <div className="flex gap-2 mt-1 flex-wrap">
                                    {description && (
                                        <>
                                            <Badge className={getCategoryBadgeStyle(analyzeCategory(description))}>
                                                {analyzeCategory(description)}
                                            </Badge>
                                            <Badge className={getPriorityBadgeStyle(analyzePriority(description))}>
                                                {(() => {
                                                    const p = analyzePriority(description);
                                                    return p === 'Critical' ? '🔴 Critical' : p === 'High' ? '🟠 High' : p === 'Medium' ? '🟡 Medium' : '🟢 Low';
                                                })()}
                                            </Badge>
                                        </>
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-2 text-right shrink-0">
                                    {language === 'tamil' ? `${description.length}/500 எழுத்துக்கள்` : `${description.length}/500 characters`}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Photo Upload */}
                    <Card className="bg-card border-border shadow-sm">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base text-foreground flex items-center gap-2">
                                <Camera className="h-4 w-4 text-primary" />
                                {t.photoLabel} ({photoUrls.length}/5)
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {photoUrls.length > 0 && (
                                <div className="mb-4">
                                    <ImageViewer images={photoUrls} onDelete={handleRemovePhoto} readOnly={false} />
                                </div>
                            )}
                            
                            {photoUrls.length < 5 && (
                                <div
                                    className="border-2 border-dashed border-border hover:border-primary/50 bg-secondary/30 transition-colors rounded-lg p-6 text-center cursor-pointer"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="p-3 bg-secondary rounded-full">
                                            <Camera className="h-6 w-6 text-muted-foreground/60" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-foreground">Add more photos <span className="text-primary">+</span></p>
                                            <p className="text-xs text-muted-foreground/60 mt-0.5">JPG, PNG, WEBP up to 10MB</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <Input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={handlePhotoChange}
                            />
                        </CardContent>
                    </Card>

                    {/* Location Map */}
                    <Card className="bg-card border-border shadow-sm overflow-hidden">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <CardTitle className="text-base text-foreground flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-red-500" />
                                    {t.locationLabel}
                                </CardTitle>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="border-primary text-primary hover:bg-primary/10 hover:text-primary"
                                    onClick={() => handleGetLocation(false)}
                                    disabled={isLocating}
                                >
                                    {isLocating ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <Navigation className="mr-2 h-4 w-4" />
                                    )}
                                    {t.myLocation}
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">Your live location is detected automatically</p>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="h-[280px] w-full">
                                <MapContainer
                                    center={[position.lat, position.lng]}
                                    zoom={13}
                                    style={{ height: '100%', width: '100%' }}
                                    ref={mapRef}
                                >
                                    <TileLayer
                                        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />
                                    <LocationPicker
                                        position={position}
                                    />
                                </MapContainer>
                            </div>
                            <div className="px-4 py-2 bg-secondary/80 text-xs text-muted-foreground flex gap-3 border-t border-border">
                                <span>📍 Lat: {position.lat.toFixed(5)}</span>
                                <span>Lng: {position.lng.toFixed(5)}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border shadow-sm flex items-center justify-between p-4">
                        <div>
                            <p className="font-semibold text-foreground text-sm">Report Anonymously</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Your identity will be hidden from authorities</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsAnonymous(!isAnonymous)}
                            className={`relative w-11 h-6 rounded-full transition-colors flex items-center px-0.5 ${isAnonymous ? 'bg-primary' : 'bg-secondary border border-border'}`}
                        >
                            <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${isAnonymous ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                    </Card>

                    <Button
                        type="submit"
                        className="w-full h-12 text-base bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/20"
                        disabled={!description.trim()}
                    >
                        {t.submit} →
                    </Button>
                </form>

                <Dialog open={!!duplicateWarning} onOpenChange={(open) => { if (!open) setDuplicateWarning(null); }}>
                    <DialogContent className="sm:max-w-md bg-card border-border shadow-xl">
                        <DialogHeader>
                            <DialogTitle className="text-foreground text-lg">Potential Duplicate Detected</DialogTitle>
                            <DialogDescription className="text-muted-foreground mt-2">
                                A similar issue has already been reported nearby.
                            </DialogDescription>
                        </DialogHeader>
                        {duplicateWarning && (
                            <div className="bg-secondary/50 border border-border rounded-lg p-4 my-2">
                                <div className="flex justify-between items-start mb-2">
                                    <code className="text-xs text-blue-500 bg-blue-500/10 px-2 py-1 rounded">#{duplicateWarning.id.slice(-6)}</code>
                                    <Badge variant="outline" className={getCategoryBadgeStyle(duplicateWarning.category)}>{duplicateWarning.category}</Badge>
                                </div>
                                <p className="text-sm text-foreground line-clamp-3 mb-3">{duplicateWarning.description}</p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <MapPin className="w-3.5 h-3.5 text-primary" />
                                    <span>~{getDistanceInMeters(position.lat, position.lng, duplicateWarning.lat, duplicateWarning.lng).toFixed(0)} meters away</span>
                                </div>
                            </div>
                        )}
                        <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-2">
                            <Button
                                variant="outline"
                                className="w-full border-border text-foreground hover:bg-accent"
                                onClick={() => {
                                    setDuplicateWarning(null);
                                    navigate('/dashboard/citizen');
                                }}
                            >
                                View Existing Report
                            </Button>
                            <Button 
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                                onClick={() => proceedToReview()}
                            >
                                Submit Anyway
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </DashboardLayout>
    );
}
