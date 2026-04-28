import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PhoneCall, Shield, ArrowRight, Siren } from 'lucide-react';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col overflow-hidden relative">
            {/* Background grid pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:40px_40px]" />
            <div className="absolute inset-0 bg-radial-[at_50%_30%] from-blue-900/30 via-transparent to-transparent" />

            {/* Header */}
            <header className="relative z-10 px-6 py-4 flex justify-between items-center border-b border-white/10">
                <div className="flex items-center gap-2">
                    <Shield className="h-8 w-8 text-blue-400" />
                    <span className="text-2xl font-black tracking-tight text-white">NILA</span>
                </div>
                <Button asChild variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:text-white bg-transparent">
                    <Link to="/language">Login</Link>
                </Button>
            </header>

            {/* Main Hero */}
            <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center gap-8">
                <div className="space-y-4 max-w-3xl">
                    <div className="inline-flex items-center gap-2 bg-blue-900/40 border border-blue-700/50 rounded-full px-4 py-1.5 text-blue-300 text-sm font-medium mb-2">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        Emergency Response System — Online
                    </div>
                    <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-none">
                        <span className="text-white">NIL</span>
                        <span className="text-blue-400">A</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-slate-400 max-w-lg mx-auto">
                        நிலா — Connecting citizens with authorities during critical moments.
                    </p>
                </div>

                {/* Emergency Contact Card */}
                <div className="w-full max-w-md bg-red-950/50 border-2 border-red-700/60 rounded-2xl p-6 shadow-2xl shadow-red-900/20">
                    <div className="flex items-center justify-center gap-3 text-red-400 mb-5">
                        <Siren className="h-7 w-7 animate-pulse" />
                        <h2 className="text-xl font-bold tracking-wide uppercase">Emergency Contacts</h2>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { label: 'Police', number: '100' },
                            { label: 'Ambulance', number: '108' },
                            { label: 'Fire', number: '101' },
                            { label: 'Women Safety', number: '1091' },
                        ].map(({ label, number }) => (
                            <a
                                key={label}
                                href={`tel:${number}`}
                                className="bg-background/10 hover:bg-red-900/40 transition-colors border border-red-800/40 p-3 rounded-xl flex flex-col items-center group"
                            >
                                <PhoneCall className="h-4 w-4 text-red-400 mb-1 group-hover:scale-110 transition-transform" />
                                <span className="text-xs text-slate-400 uppercase tracking-wider">{label}</span>
                                <span className="text-2xl font-black text-red-300">{number}</span>
                            </a>
                        ))}
                    </div>
                </div>

                <Button asChild size="lg" className="h-14 px-10 text-lg rounded-full bg-blue-600 hover:bg-blue-500 shadow-xl shadow-blue-900/40 font-semibold">
                    <Link to="/language">
                        Get Started
                        <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </main>

            <footer className="relative z-10 py-4 text-center text-sm text-slate-600 border-t border-white/5">
                © {new Date().getFullYear()} NILA Emergency Services
            </footer>
        </div>
    );
}
