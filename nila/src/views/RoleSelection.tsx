import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { User, ShieldCheck } from 'lucide-react';

export default function RoleSelection() {
    const navigate = useNavigate();
    const { setRole, language } = useAppStore();

    const t = {
        title: language === 'tamil' ? 'உங்கள் பாத்திரத்தை தேர்ந்தெடுக்கவும்' : 'Select Your Portal',
        subtitle: language === 'tamil'
            ? 'தொடர உங்கள் பாத்திரத்தை தேர்ந்தெடுக்கவும்'
            : 'Choose your role to access the secure login area.',
        citizen: language === 'tamil' ? 'குடிமகன் போர்டல்' : 'Citizen Portal',
        citizenDesc: language === 'tamil'
            ? 'சம்பவங்களை புகாரளிக்கவும், அவசர உதவி கோரவும்'
            : 'Report incidents, request emergency assistance, and track updates.',
        authority: language === 'tamil' ? 'அதிகாரி போர்டல்' : 'Authority Portal',
        authorityDesc: language === 'tamil'
            ? 'இடம் கண்காணிப்பு மற்றும் அவசர மேலாண்மை'
            : 'Manage emergency dispatches, view active reports, and coordinate response.',
    };

    const handleSelect = (role: 'citizen' | 'authority') => {
        setRole(role);
        if (role === 'citizen') {
            navigate('/citizen-login');
        } else {
            navigate('/authority-login');
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:40px_40px]" />

            <div className="relative z-10 w-full max-w-4xl space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold tracking-tight">{t.title}</h1>
                    <p className="text-slate-400">{t.subtitle}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mt-10">
                    {/* Citizen Card */}
                    <Card
                        className="group cursor-pointer bg-slate-900/80 border-slate-700/50 hover:border-blue-500/60 hover:bg-slate-800/80 hover:shadow-2xl hover:shadow-blue-900/20 hover:-translate-y-1 transition-all duration-300"
                        onClick={() => handleSelect('citizen')}
                    >
                        <CardHeader className="text-center pb-2 pt-8">
                            <div className="mx-auto bg-blue-900/40 border border-blue-700/40 p-5 rounded-full w-24 h-24 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <User className="h-12 w-12 text-blue-400" />
                            </div>
                            <CardTitle className="text-2xl text-white">{t.citizen}</CardTitle>
                            <CardDescription className="text-slate-400 text-base mt-2">{t.citizenDesc}</CardDescription>
                        </CardHeader>
                        <CardContent className="text-center pb-8">
                            <span className="text-blue-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                Continue as Citizen →
                            </span>
                        </CardContent>
                    </Card>

                    {/* Authority Card */}
                    <Card
                        className="group cursor-pointer bg-slate-900/80 border-slate-700/50 hover:border-purple-500/60 hover:bg-slate-800/80 hover:shadow-2xl hover:shadow-purple-900/20 hover:-translate-y-1 transition-all duration-300"
                        onClick={() => handleSelect('authority')}
                    >
                        <CardHeader className="text-center pb-2 pt-8">
                            <div className="mx-auto bg-purple-900/40 border border-purple-700/40 p-5 rounded-full w-24 h-24 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <ShieldCheck className="h-12 w-12 text-purple-400" />
                            </div>
                            <CardTitle className="text-2xl text-white">{t.authority}</CardTitle>
                            <CardDescription className="text-slate-400 text-base mt-2">{t.authorityDesc}</CardDescription>
                        </CardHeader>
                        <CardContent className="text-center pb-8">
                            <span className="text-purple-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                Continue as Authority →
                            </span>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
