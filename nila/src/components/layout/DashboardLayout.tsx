import React from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { FloatingEmergencyCall } from '@/components/FloatingEmergencyCall';
import { FloatingChatbox } from '@/components/FloatingChatbox';
import { useAppStore } from '@/store/useAppStore';

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
    const role = useAppStore((s) => s.role);

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-300">
            <Header />
            <div className="flex flex-1">
                {/* Desktop Sidebar */}
                <aside className="hidden md:block w-[220px] lg:w-[240px] shrink-0">
                    <Sidebar className="sticky top-14 h-[calc(100vh-3.5rem)]" />
                </aside>
                {/* Main Content */}
                <main className="flex-1 min-w-0 overflow-auto">
                    {children}
                </main>
            </div>

            {/* Floating Widgets — Citizen only, stacked vertically */}
            {role === 'citizen' && (
                <div className="fixed bottom-6 right-6 z-50 flex flex-col-reverse items-center gap-4">
                    <FloatingEmergencyCall />
                    <FloatingChatbox />
                </div>
            )}
        </div>
    );
};
