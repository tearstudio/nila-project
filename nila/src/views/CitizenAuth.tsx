import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, Phone, ShieldCheck } from 'lucide-react';

export default function CitizenAuth() {
    const [step, setStep] = useState<1 | 2>(1);
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const { login, language } = useAppStore();

    const t = {
        title: language === 'tamil' ? 'குடிமகன் சரிபார்ப்பு' : 'Citizen Verification',
        step1Desc: language === 'tamil' ? 'உங்கள் தொலைபேசி எண்ணை உள்ளிடவும்' : 'Enter your phone number to receive a verification code',
        step2Desc: language === 'tamil' ? `${phone}-க்கு குறியீடு அனுப்பப்பட்டது` : `We sent a code to ${phone}`,
        sendOtp: language === 'tamil' ? 'OTP அனுப்பு' : 'Send OTP',
        verify: language === 'tamil' ? 'சரிபார்' : 'Verify & Continue',
        phoneLabel: language === 'tamil' ? 'தொலைபேசி எண்' : 'Phone Number',
        otpLabel: language === 'tamil' ? 'சரிபார்ப்பு குறியீடு' : 'Verification Code',
        changePh: language === 'tamil' ? 'எண்ணை மாற்று' : 'Change phone number',
    };

    const handleSendOtp = (e: React.FormEvent) => {
        e.preventDefault();
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length < 10) {
            toast.error('Invalid phone number', { description: 'Please enter a valid 10-digit number.' });
            return;
        }
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            setStep(2);
            toast.success('OTP Sent!', { description: `Verification code sent to ${phone}` });
        }, 1500);
    };

    const handleVerifyOtp = (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.length < 4) {
            toast.error('Invalid OTP', { description: 'Please enter the 4-digit verification code.' });
            return;
        }
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            login(phone, 'citizen');
            toast.success('Verified!', { description: 'Welcome to NILA Citizen Portal.' });
            navigate('/dashboard/citizen');
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:40px_40px]" />

            <Card className="relative z-10 w-full max-w-md bg-slate-900/90 border-slate-700/50 shadow-2xl">
                <CardHeader className="space-y-1 text-center pt-8">
                    <div className="mx-auto bg-blue-900/40 border border-blue-700/40 p-3 rounded-full w-16 h-16 flex items-center justify-center mb-2">
                        <ShieldCheck className="h-8 w-8 text-blue-400" />
                    </div>
                    <CardTitle className="text-2xl text-white">{t.title}</CardTitle>
                    <CardDescription className="text-slate-400">
                        {step === 1 ? t.step1Desc : t.step2Desc}
                    </CardDescription>

                    {/* Step indicators */}
                    <div className="flex items-center justify-center gap-2 pt-2">
                        {[1, 2].map((s) => (
                            <div
                                key={s}
                                className={`h-1.5 rounded-full transition-all duration-300 ${step >= s ? 'bg-blue-500 w-8' : 'bg-slate-700 w-4'
                                    }`}
                            />
                        ))}
                    </div>
                </CardHeader>

                <CardContent className="pb-8">
                    {step === 1 ? (
                        <form onSubmit={handleSendOtp} className="space-y-4 mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="phone" className="text-slate-300">{t.phoneLabel}</Label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                                    <Input
                                        id="phone"
                                        placeholder="+91 98765 43210"
                                        className="pl-10 h-12 bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500"
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        maxLength={15}
                                    />
                                </div>
                            </div>
                            <Button className="w-full h-12 text-base bg-blue-600 hover:bg-blue-500" type="submit" disabled={isLoading}>
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : t.sendOtp}
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOtp} className="space-y-4 mt-4">
                            <div className="space-y-2 flex flex-col items-center">
                                <Label htmlFor="otp" className="text-slate-300 self-start">{t.otpLabel}</Label>
                                <Input
                                    id="otp"
                                    placeholder="1 2 3 4"
                                    className="w-full h-14 text-center text-3xl tracking-[1em] bg-slate-800 border-slate-600 text-white placeholder:text-slate-600 focus:border-blue-500"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={4}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                />
                                <p className="text-xs text-slate-500 mt-1">Enter any 4 digits for demo purposes</p>
                            </div>
                            <Button
                                className="w-full h-12 text-base bg-blue-600 hover:bg-blue-500"
                                type="submit"
                                disabled={isLoading || otp.length < 4}
                            >
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : t.verify}
                            </Button>
                            <Button variant="ghost" size="sm" className="w-full text-slate-400 hover:text-white" type="button" onClick={() => setStep(1)} disabled={isLoading}>
                                {t.changePh}
                            </Button>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
