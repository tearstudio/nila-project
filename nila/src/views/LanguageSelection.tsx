import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import type { Language } from '@/store/useAppStore';
import { Card, CardContent } from '@/components/ui/card';
import { Globe } from 'lucide-react';

const languages: { code: Language; label: string; sublabel: string; flag: string; greeting: string }[] = [
    {
        code: 'english',
        label: 'English',
        sublabel: 'Continue in English',
        flag: '🇬🇧',
        greeting: 'Welcome to NILA',
    },
    {
        code: 'tamil',
        label: 'தமிழ்',
        sublabel: 'தமிழில் தொடரவும்',
        flag: '🇮🇳',
        greeting: 'நிலாவிற்கு வரவேற்கிறோம்',
    },
];

export default function LanguageSelection() {
    const navigate = useNavigate();
    const { setLanguage } = useAppStore();

    const handleSelect = (lang: Language) => {
        setLanguage(lang);
        navigate('/role-selection');
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:40px_40px]" />

            <div className="relative z-10 w-full max-w-lg space-y-8">
                {/* Header */}
                <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-900/40 border border-blue-700/40 mb-2">
                        <Globe className="h-8 w-8 text-blue-400" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">Select Your Language</h1>
                    <p className="text-slate-400">
                        மொழியை தேர்ந்தெடுக்கவும் / Choose your preferred language
                    </p>
                </div>

                {/* Language Cards */}
                <div className="grid grid-cols-1 gap-4">
                    {languages.map((lang) => (
                        <Card
                            key={lang.code}
                            onClick={() => handleSelect(lang.code)}
                            className="group cursor-pointer bg-slate-900/80 border-slate-700/50 hover:border-blue-500/70 hover:bg-slate-800/80 transition-all duration-300 hover:shadow-lg hover:shadow-blue-900/20 hover:-translate-y-0.5"
                        >
                            <CardContent className="flex items-center gap-5 p-6">
                                <span className="text-5xl">{lang.flag}</span>
                                <div className="flex-1">
                                    <p className="text-2xl font-bold text-white group-hover:text-blue-300 transition-colors">
                                        {lang.label}
                                    </p>
                                    <p className="text-slate-400 text-sm mt-1">{lang.sublabel}</p>
                                    <p className="text-blue-400/60 text-xs mt-1 italic">{lang.greeting}</p>
                                </div>
                                <div className="w-8 h-8 rounded-full border border-slate-600 group-hover:border-blue-500 group-hover:bg-blue-500/10 flex items-center justify-center transition-all">
                                    <span className="text-slate-500 group-hover:text-blue-400 transition-colors">→</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
