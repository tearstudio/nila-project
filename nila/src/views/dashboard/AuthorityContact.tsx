import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Phone, Shield, Building2 } from 'lucide-react';

interface Authority {
    id: string;
    name: string;
    designation: string;
    department: string;
    area: string;
    phone: string;
    avatar: string;
    isAvailable: boolean;
    color: string;
    icon: React.ElementType;
    email?: string;
}

const AUTHORITIES: Authority[] = [
    {
        id: 'AUTH-001',
        name: 'District Collector',
        designation: 'Collector & District Magistrate',
        department: 'Revenue Department',
        area: 'Salem District',
        phone: '0427-2450301',
        avatar: 'DC',
        isAvailable: true,
        color: 'from-blue-900/40 to-blue-800/20',
        icon: Shield,
        email: 'collrslm@nic.in'
    },
    {
        id: 'AUTH-002',
        name: 'Block Development Officer',
        designation: 'BDO',
        department: 'Block Panchayat',
        area: 'Salem',
        phone: '7402606775',
        avatar: 'BD',
        isAvailable: true,
        color: 'from-green-900/40 to-green-800/20',
        icon: Building2,
        email: 'salemblock2022@gmail.com'
    },
    {
        id: 'AUTH-003',
        name: 'Village Development Officer',
        designation: 'BDO',
        department: 'Village Panchayat',
        area: 'Salem',
        phone: '7402606795',
        avatar: 'VD',
        isAvailable: true,
        color: 'from-orange-900/40 to-orange-800/20',
        icon: Building2,
        email: 'bdoslm-tnslm@nic.in'
    },
    {
        id: 'AUTH-004',
        name: 'Corporation Commissioner',
        designation: 'Commissioner',
        department: 'Salem Corporation',
        area: 'Salem City',
        phone: '0427-2213131',
        avatar: 'CC',
        isAvailable: true,
        color: 'from-red-900/40 to-red-800/20',
        icon: Shield,
        email: 'commr.salem@tn.gov.in'
    },
    {
        id: 'AUTH-005',
        name: 'Regional Director',
        designation: 'Director',
        department: 'Municipal Administration',
        area: 'Salem Region',
        phone: '0427-2350536',
        avatar: 'RD',
        isAvailable: true,
        color: 'from-purple-900/40 to-purple-800/20',
        icon: Building2,
        email: 'rdmaslmr2022@gmail.com'
    }
];

export default function AuthorityContact() {
    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 space-y-5 pb-28">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-white">Authority Contacts</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Contact locality authorities directly for urgent matters
                    </p>
                </div>

                {/* Emergency Banner */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-red-900/50 to-red-800/30 border border-red-800/50">
                    <div className="flex items-center justify-center w-11 h-11 rounded-full bg-red-600 shrink-0">
                        <Phone className="h-5 w-5 text-white fill-white" />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-bold text-white">National Emergency Number</p>
                        <p className="text-xs text-slate-400">Available 24/7 for life-threatening emergencies</p>
                    </div>
                    <Button
                        asChild
                        className="bg-red-600 hover:bg-red-500 text-white font-bold px-5 shrink-0"
                    >
                        <a href="tel:112">
                            <Phone className="mr-2 h-4 w-4 fill-white" /> Call 112
                        </a>
                    </Button>
                </div>

                {/* Authority Grid */}
                <div className="space-y-3">
                    {AUTHORITIES.map((auth) => {
                        const Icon = auth.icon;
                        return (
                            <Card
                                key={auth.id}
                                className={`bg-gradient-to-r ${auth.color} border-slate-800 hover:border-slate-700 transition-all`}
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-4">
                                        {/* Avatar (Left) */}
                                        <div className="relative shrink-0">
                                            <div className="w-14 h-14 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                                                <span className="text-lg font-bold text-slate-300">{auth.avatar}</span>
                                            </div>
                                            <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${auth.isAvailable ? 'bg-green-500' : 'bg-slate-500'}`} />
                                        </div>

                                        {/* Details (Middle) */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <p className="text-sm font-bold text-white truncate">{auth.name}</p>
                                                {auth.isAvailable && (
                                                    <Badge className="bg-green-900/50 text-green-400 border-green-700 text-[10px] h-4 px-1.5">
                                                        Available
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <Icon className="h-3 w-3 text-slate-500 shrink-0" />
                                                <p className="text-xs text-slate-400 truncate">{auth.designation} · {auth.department}</p>
                                            </div>
                                            <p className="text-xs text-slate-500 mt-0.5 truncate flex items-center gap-2">
                                                <span>📍 {auth.area}</span>
                                                {auth.email && (
                                                    <a href={`mailto:${auth.email}`} className="hover:text-blue-400">
                                                        ✉️ {auth.email}
                                                    </a>
                                                )}
                                                <span className="font-mono text-[10px] ml-auto text-slate-600">ID: {auth.id}</span>
                                            </p>
                                        </div>

                                        {/* Call Button (Right) */}
                                        <Button
                                            asChild
                                            size="sm"
                                            className="bg-blue-600 hover:bg-blue-500 text-white shrink-0 h-9 px-4"
                                        >
                                            <a href={`tel:${auth.phone.replace(/\s/g, '')}`}>
                                                <Phone className="mr-1.5 h-3.5 w-3.5" />
                                                Call
                                            </a>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </DashboardLayout>
    );
}
