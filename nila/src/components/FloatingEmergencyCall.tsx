import { useState, useEffect } from 'react';
import { Phone, Loader2, CheckCircle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export const FloatingEmergencyCall = () => {
    const { setDraftComplaint, submitComplaint } = useAppStore();
    const [status, setStatus] = useState<'idle' | 'locating' | 'success'>('idle');
    const [sosId, setSosId] = useState<string | null>(null);

    useEffect(() => {
        if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
            Notification.requestPermission();
        }
    }, []);

    const handleSOS = () => {
        if (status !== 'idle') return;
        setStatus('locating');

        const executeSOS = (lat: number, lng: number) => {
            setDraftComplaint({
                description: 'EMERGENCY — Immediate assistance required',
                lat,
                lng,
                photoUrls: [],
                category: 'Emergency',
                priority: 'Critical'
            });
            const id = submitComplaint();
            setSosId(id);
            setStatus('success');

            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('🚨 SOS EMERGENCY ALERT', { 
                    body: 'A citizen requires immediate assistance!',
                    icon: '/favicon.ico'
                });
            }
        };

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    executeSOS(pos.coords.latitude, pos.coords.longitude);
                },
                () => {
                    executeSOS(11.6643, 78.1460); // Fallback coords
                },
                { enableHighAccuracy: true, timeout: 5000 }
            );
        } else {
            executeSOS(11.6643, 78.1460);
        }
    };

    const reset = () => {
        setStatus('idle');
        setSosId(null);
    };

    return (
        <>
            <button
                onClick={handleSOS}
                disabled={status !== 'idle'}
                className="flex items-center justify-center w-14 h-14 rounded-full bg-red-600 hover:bg-red-500 active:bg-red-700 shadow-2xl shadow-red-900/60 transition-all duration-200 hover:scale-110 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
                title="SOS Emergency"
                aria-label="SOS Emergency"
            >
                <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-40" />
                {status === 'locating' ? (
                    <Loader2 className="relative h-6 w-6 text-white animate-spin" />
                ) : (
                    <Phone className="relative h-6 w-6 text-white fill-white" />
                )}
            </button>

            <Dialog open={status === 'success'} onOpenChange={(open) => !open && reset()}>
                <DialogContent className="sm:max-w-md border-red-900/50 bg-card">
                    <DialogHeader>
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-900/30 mb-4">
                            <CheckCircle className="h-8 w-8 text-green-500" />
                        </div>
                        <DialogTitle className="text-center text-xl pb-2">SOS Sent ✅</DialogTitle>
                        <DialogDescription className="text-center space-y-3">
                            <p className="font-medium text-foreground">Authorities have been notified immediately.</p>
                            <div className="bg-secondary/50 rounded-lg p-3 inline-block">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Your ID</p>
                                <p className="font-mono text-lg font-bold text-primary">{sosId}</p>
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="sm:justify-center mt-4">
                        <Button onClick={reset} className="w-full sm:w-auto">
                            Understood
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};
