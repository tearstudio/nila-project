import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/useAppStore';
import { Phone, User, Users } from 'lucide-react';

export default function WorkersDirectory() {
    const { workers, language } = useAppStore();

    const t = {
        title: language === 'tamil' ? 'கள பணியாளர்கள்' : 'Field Technicians',
        subtitle: language === 'tamil' ? 'உங்கள் பகுதியில் உள்ள அதிகாரப்பூர்வ NILA பணியாளர்கள்' : 'Official NILA field response team members in your operational zone.',
        callText: language === 'tamil' ? 'அழைக்க' : 'Call dispatch',
    };

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6 pb-28">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-900/30 flex items-center justify-center border border-orange-800/50">
                        <Users className="h-6 w-6 text-orange-400" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white tracking-tight">{t.title}</h1>
                        <p className="text-slate-400 text-sm mt-1">{t.subtitle}</p>
                    </div>
                </div>

                {/* Workers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-8">
                    {workers.map((worker) => (
                        <Card key={worker.id} className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-all hover:shadow-lg hover:shadow-orange-900/10 group overflow-hidden">
                            <CardContent className="p-4 sm:p-5 flex items-center gap-4">

                                {/* Avatar */}
                                <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center overflow-hidden shrink-0 group-hover:border-orange-500/50 transition-colors">
                                    {worker.photoUrl ? (
                                        <img src={worker.photoUrl} alt={worker.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="h-7 w-7 text-slate-500" />
                                    )}
                                </div>

                                {/* Details */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-mono text-orange-400/80 mb-0.5">{worker.id}</p>
                                    <h3 className="text-lg font-bold text-white truncate">{worker.name}</h3>
                                    <p className="text-sm text-slate-400">{worker.role}</p>
                                </div>

                                {/* Call Action */}
                                <Button
                                    asChild
                                    size="icon"
                                    className="h-12 w-12 rounded-full bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/20 shrink-0 hover:scale-105 transition-transform"
                                >
                                    <a href={`tel:${worker.phone.replace(/\s+/g, '')}`} title={t.callText}>
                                        <Phone className="h-5 w-5" />
                                    </a>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
}
