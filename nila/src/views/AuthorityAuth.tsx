import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, ShieldCheck, User } from 'lucide-react';

export default function AuthorityAuth() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const { login } = useAppStore();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error('Incomplete credentials', { description: 'Please enter your authority email and password.' });
            return;
        }

        // Simple email validation
        if (!email.includes('@')) {
            toast.error('Invalid email format');
            return;
        }

        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            login(email, 'authority');
            toast.success('Authentication Successful', { description: 'Welcome to the Authority Command Center.' });
            navigate('/dashboard/authority');
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:40px_40px]" />

            <Card className="relative z-10 w-full max-w-md bg-slate-900/90 border-slate-700/50 shadow-2xl">
                <CardHeader className="space-y-1 text-center pt-8">
                    <div className="mx-auto bg-purple-900/40 border border-purple-700/40 p-3 rounded-full w-16 h-16 flex items-center justify-center mb-2">
                        <ShieldCheck className="h-8 w-8 text-purple-400" />
                    </div>
                    <CardTitle className="text-2xl text-white">Authority Login</CardTitle>
                    <CardDescription className="text-slate-400">
                        Secure access for authorized personnel only
                    </CardDescription>
                </CardHeader>
                <CardContent className="pb-8">
                    <form onSubmit={handleLogin} className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-slate-300">Authority Email</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="officer@nila.gov.in"
                                    className="pl-10 h-12 bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-2 pb-2">
                            <Label htmlFor="password" className="text-slate-300">Secure Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                className="h-12 bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <Button
                            className="w-full h-12 text-base bg-purple-700 hover:bg-purple-600 font-semibold"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Authenticate Securely'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
