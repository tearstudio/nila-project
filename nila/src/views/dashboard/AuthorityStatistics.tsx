import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line, Legend } from 'recharts';
import { useAppStore } from '@/store/useAppStore';

const CATEGORY_COLORS: Record<string, string> = {
    'Road': '#3b82f6',
    'Flooding': '#0ea5e9',
    'Electricity': '#eab308',
    'Sanitation': '#22c55e',
    'Water Supply': '#8b5cf6',
    'Other': '#64748b'
};

const STATUS_COLORS = {
    'Pending': '#ef4444',
    'In Review': '#eab308',
    'Dispatched': '#3b82f6',
    'Resolved': '#22c55e'
};

export const AuthorityStatistics = () => {
    const complaints = useAppStore(state => state.complaints);

    const categoryData = useMemo(() => {
        const counts: Record<string, number> = {};
        complaints.forEach(c => { counts[c.category] = (counts[c.category] || 0) + 1; });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [complaints]);

    const statusData = useMemo(() => {
        const pending = complaints.filter(c => c.status === 'Pending').length;
        const inReview = complaints.filter(c => c.status === 'In Review').length;
        const dispatched = complaints.filter(c => c.status === 'Dispatched').length;
        const resolved = complaints.filter(c => c.status === 'Resolved').length;
        return [
            { name: 'Pending', count: pending, fill: STATUS_COLORS['Pending'] },
            { name: 'In Review', count: inReview, fill: STATUS_COLORS['In Review'] },
            { name: 'Dispatched', count: dispatched, fill: STATUS_COLORS['Dispatched'] },
            { name: 'Resolved', count: resolved, fill: STATUS_COLORS['Resolved'] },
        ];
    }, [complaints]);

    const timelineData = useMemo(() => {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().split('T')[0];
        });

        const countsByDate = complaints.reduce((acc: Record<string, number>, c) => {
            const dateStr = new Date(c.timestamp).toISOString().split('T')[0];
            acc[dateStr] = (acc[dateStr] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return last7Days.map(date => ({
            date: date.slice(5),
            complaints: countsByDate[date] || 0
        }));
    }, [complaints]);

    const avgResolutionTime = useMemo(() => {
        const resolved = complaints.filter(c => c.status === 'Resolved');
        if (resolved.length === 0) return 'N/A';

        let totalMs = 0;
        resolved.forEach(c => {
            const start = new Date(c.timestamp).getTime();
            const endActivity = c.activityLog.find(l => l.status === 'Resolved');
            const end = endActivity ? new Date(endActivity.timestamp).getTime() : Date.now();
            totalMs += (end - start);
        });
        const avgHours = totalMs / resolved.length / (1000 * 60 * 60);
        return avgHours < 24 ? `${Math.round(avgHours)}h` : `${Math.round(avgHours / 24)}d`;
    }, [complaints]);

    const mostCommonIssue = useMemo(() => {
        if (categoryData.length === 0) return 'N/A';
        return categoryData.sort((a, b) => b.value - a.value)[0].name;
    }, [categoryData]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-6">
            <div className="md:col-span-2 xl:col-span-3 flex flex-wrap gap-4">
                <div className="flex-1 bg-card border border-border rounded-xl p-4 shadow-sm min-w-[200px]">
                    <p className="text-sm text-muted-foreground uppercase font-bold tracking-wider">Avg. Resolution</p>
                    <p className="text-2xl font-black text-foreground mt-1">{avgResolutionTime}</p>
                </div>
                <div className="flex-1 bg-card border border-border rounded-xl p-4 shadow-sm min-w-[200px]">
                    <p className="text-sm text-muted-foreground uppercase font-bold tracking-wider">Most Common Issue</p>
                    <p className="text-2xl font-black text-foreground mt-1">{mostCommonIssue}</p>
                </div>
            </div>

            <Card className="bg-card border-border shadow-sm flex flex-col">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base text-card-foreground">Complaints by Category</CardTitle>
                </CardHeader>
                <CardContent className="h-[250px] flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || CATEGORY_COLORS['Other']} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card className="bg-card border-border shadow-sm flex flex-col">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base text-card-foreground">Complaints by Status</CardTitle>
                </CardHeader>
                <CardContent className="h-[250px] flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={statusData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                            <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                            <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                            <Tooltip cursor={{ fill: 'var(--muted)' }} contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }} />
                            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card className="bg-card border-border shadow-sm flex flex-col xl:col-span-1 md:col-span-2">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base text-card-foreground">Last 7 Days (Submitted)</CardTitle>
                </CardHeader>
                <CardContent className="h-[250px] flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={timelineData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                            <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                            <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                            <Tooltip contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }} />
                            <Line type="monotone" dataKey="complaints" stroke="var(--primary)" strokeWidth={3} dot={{ fill: 'var(--primary)', r: 4 }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
};
