import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { analyzeCategory, analyzePriority } from '@/utils/complaintAnalyzer';
import type { ComplaintCategory, ComplaintPriority } from '@/utils/complaintAnalyzer';

export type Language = 'english' | 'tamil';
export type Role = 'citizen' | 'authority' | null;
export type ComplaintStatus = 'Pending' | 'In Review' | 'Dispatched' | 'Resolved';

export interface UserProfile {
    name: string;
    phone: string;
    age?: number;
    photoUrl: string;
    isVerified: boolean;
}

export interface UserLocation {
    lat: number;
    lng: number;
    addressText: string;
}

export interface ComplaintActivity {
    id: string;
    timestamp: string;
    status: ComplaintStatus;
    actor: string;
    note?: string;
}

export interface UserNotification {
    id: string;
    complaintId: string;
    message: string;
    timestamp: string;
    isRead: boolean;
}

export interface Worker {
    id: string;
    name: string;
    role: 'Technician';
    phone: string;
    photoUrl: string;
    status: 'available' | 'busy';
}

export interface Complaint {
    id: string;
    name: string;
    phone?: string;
    description: string;
    lat: number;
    lng: number;
    photoUrls: string[];
    status: ComplaintStatus;
    timestamp: string;
    assignedWorkerId?: string;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    activityLog: ComplaintActivity[];
    isAnonymous: boolean;
    upvotes: number;
    upvotedBy: string[];
}

export interface DraftComplaint {
    description: string;
    phone?: string;
    lat?: number;
    lng?: number;
    photoUrls: string[];
    category?: ComplaintCategory;
    priority?: ComplaintPriority;
    isAnonymous?: boolean;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

export interface CivicAnnouncement {
    id: string;
    title: string;
    description: string;
    date: string;
}

// Legacy alias for compatibility
export type ReportedIssue = Complaint & { createdAt: string; reportedBy: string };

interface AppState {
    // Auth
    isAuthenticated: boolean;
    userPhone: string | null;
    login: (phone: string, role: Role) => void;
    logout: () => void;

    // Role & Language
    role: Role;
    language: Language;
    setRole: (role: Role) => void;
    setLanguage: (lang: Language) => void;

    // User Profile
    userProfile: UserProfile;
    setUserProfile: (profile: Partial<UserProfile>) => void;

    // User Location
    userLocation: UserLocation | null;
    setUserLocation: (loc: UserLocation) => void;

    // Complaints
    complaints: Complaint[];
    draftComplaint: DraftComplaint | null;
    setDraftComplaint: (draft: DraftComplaint | null) => void;
    submitComplaint: () => string | null; // returns new ID
    updateComplaintStatus: (id: string, status: ComplaintStatus, remark?: string) => void;
    updateComplaintPriority: (id: string, priority: ComplaintPriority) => void;
    upvoteComplaint: (id: string, userPhone: string) => void;
    simulateAuthorityUpdate: () => void;

    // Notifications
    notifications: UserNotification[];
    addNotification: (notification: Omit<UserNotification, 'id' | 'timestamp' | 'isRead'>) => void;
    markNotificationsRead: () => void;

    // Chat
    chatHistory: ChatMessage[];
    addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
    clearChat: () => void;

    // Workers
    workers: Worker[];
    assignWorkerToComplaint: (complaintId: string, workerId: string) => void;

    // Legacy compatibility
    reportedIssues: Complaint[];
    addIssue: (issue: Omit<ReportedIssue, 'id' | 'createdAt' | 'status' | 'timestamp' | 'name'>) => void;

    // Civic Announcements
    civicAnnouncements: CivicAnnouncement[];
}

const SEED_COMPLAINTS: Complaint[] = [
    {
        id: 'seed-1',
        name: 'John Doe',
        phone: '+91 9876543210',
        description: 'Large pothole causing traffic hazards on the main road near the junction.',
        lat: 11.6643,
        lng: 78.1460,
        photoUrls: [],
        status: 'In Review',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        category: 'Road',
        priority: 'High',
        isAnonymous: false,
        upvotes: 12,
        upvotedBy: ['9876543210'],
        activityLog: [
            { id: 'sdl1', timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), status: 'Pending', actor: 'Citizen', note: 'Complaint submitted' },
            { id: 'sdl2', timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), status: 'In Review', actor: 'Authority', note: 'Status updated to in-progress' }
        ]
    },
    {
        id: 'seed-2',
        name: 'Priya Rajan',
        phone: '+91 9876543211',
        description: 'Flooding near the underpass — water level rising rapidly after rain.',
        lat: 11.6543,
        lng: 78.1360,
        photoUrls: [],
        status: 'Pending',
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
        category: 'Flooding',
        priority: 'Critical',
        isAnonymous: true,
        upvotes: 45,
        upvotedBy: [],
        activityLog: [
            { id: 'sdl3', timestamp: new Date(Date.now() - 3600000 * 5).toISOString(), status: 'Pending', actor: 'Citizen', note: 'Complaint submitted' }
        ]
    },
    {
        id: 'seed-3',
        name: 'Karan M',
        phone: '+91 9876543212',
        description: 'Broken street light at the main avenue — dangerous at night.',
        lat: 11.6700,
        lng: 78.1500,
        photoUrls: [],
        status: 'Resolved',
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
        category: 'Electricity',
        priority: 'High',
        isAnonymous: false,
        upvotes: 3,
        upvotedBy: [],
        activityLog: [
            { id: 'sdl4', timestamp: new Date(Date.now() - 3600000 * 48).toISOString(), status: 'Pending', actor: 'Citizen', note: 'Complaint submitted' },
            { id: 'sdl5', timestamp: new Date(Date.now() - 3600000 * 30).toISOString(), status: 'In Review', actor: 'Authority', note: 'Status updated to in-progress' },
            { id: 'sdl6', timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), status: 'Resolved', actor: 'Authority', note: 'Status updated to resolved' }
        ]
    },
];

const SEED_ANNOUNCEMENTS: CivicAnnouncement[] = [
    {
        id: 'ann-1',
        title: 'Planned Power Cut',
        description: 'Salem South zones will experience a power outage today from 10:00 AM to 02:00 PM for maintenance.',
        date: 'Today',
    },
    {
        id: 'ann-2',
        title: 'Heavy Rain Warning',
        description: 'Avoid Yercaud main road and junction underpasses due to severe waterlogging.',
        date: 'Today',
    }
];

const SEED_WORKERS: Worker[] = Array.from({ length: 10 }).map((_, i) => ({
    id: `W${i + 1}`,
    name: `Technician ${i + 1}`,
    role: 'Technician',
    phone: `+91 98765 ${(10000 + i).toString()}`,
    photoUrl: '',
    status: 'available'
}));

export const useAppStore = create<AppState>()(persist((set, get) => ({
    // Auth state
    isAuthenticated: false,
    userPhone: null,
    login: (phone, role) => {
        const profileUpdate = role === 'authority'
            ? { name: 'Municipal Corporation', age: undefined as number | undefined }
            : {};
        set((state) => ({
            isAuthenticated: true,
            userPhone: phone,
            role,
            userProfile: { ...state.userProfile, ...profileUpdate },
        }));
    },
    logout: () =>
        set({
            isAuthenticated: false,
            role: null,
            userPhone: null,
            language: 'english',
            chatHistory: [],
            draftComplaint: null,
        }),

    // Role & Language
    role: null,
    language: (localStorage.getItem('nila_language') as Language) || 'english',
    setRole: (role) => set({ role }),
    setLanguage: (lang) => { 
        localStorage.setItem('nila_language', lang);
        set({ language: lang });
    },

    // User Profile
    userProfile: {
        name: 'John Doe',
        phone: '+91 9876543210',
        age: 28,
        photoUrl: '',
        isVerified: true,
    },
    setUserProfile: (profile) =>
        set((state) => ({
            userProfile: { ...state.userProfile, ...profile },
        })),

    // User Location
    userLocation: null,
    setUserLocation: (loc) => set({ userLocation: loc }),

    // Complaints
    complaints: SEED_COMPLAINTS,
    draftComplaint: null,
    setDraftComplaint: (draft) => set({ draftComplaint: draft }),
    submitComplaint: () => {
        const { draftComplaint, userProfile } = get();
        if (!draftComplaint) return null;
        const id = `NILA-${Date.now()}`;
        const category = draftComplaint.category || analyzeCategory(draftComplaint.description);
        const priority = draftComplaint.priority || analyzePriority(draftComplaint.description);

        const generatedPhone = draftComplaint.phone || userProfile.phone || `+91 ${Math.floor(1000000000 + Math.random() * 9000000000)}`;

        const newComplaint: Complaint = {
            id,
            name: userProfile.name,
            phone: generatedPhone,
            description: draftComplaint.description,
            lat: draftComplaint.lat ?? 11.6643,
            lng: draftComplaint.lng ?? 78.1460,
            photoUrls: draftComplaint.photoUrls || [],
            status: 'Pending',
            timestamp: new Date().toISOString(),
            category,
            priority,
            isAnonymous: draftComplaint.isAnonymous ?? false,
            upvotes: 0,
            upvotedBy: [],
            activityLog: [{
                id: `log-${Date.now()}`,
                timestamp: new Date().toISOString(),
                status: 'Pending',
                actor: 'Citizen',
                note: 'Complaint submitted'
            }],
        };
        set((state) => ({
            complaints: [...state.complaints, newComplaint],
            draftComplaint: null,
        }));
        return id;
    },
    updateComplaintStatus: (id, status, remark) => {
        const { complaints, workers } = get();
        const complaint = complaints.find(c => c.id === id);
        if (!complaint || complaint.status === status) return;
        
        let assignedWorkerId = complaint.assignedWorkerId;
        let workerAssignedNow = false;

        if ((status === 'In Review' || status === 'Dispatched') && !assignedWorkerId) {
            const availableWorker = workers.find(w => w.status === 'available');
            if (availableWorker) {
                assignedWorkerId = availableWorker.id;
                workerAssignedNow = true;
                import('sonner').then(({ toast }) => toast.success(`Auto-assigned ${availableWorker.name}`));
            } else {
                import('sonner').then(({ toast }) => toast.error("No technicians available"));
            }
        }

        get().addNotification({
            complaintId: id,
            message: `Your complaint ${id} is now ${status}`,
        });

        if (workerAssignedNow && assignedWorkerId) {
            const workerName = workers.find(w => w.id === assignedWorkerId)?.name || 'a technician';
            get().addNotification({
                complaintId: id,
                message: `Assigned ${workerName} to your complaint.`,
            });
        }

        set((state) => ({
            complaints: state.complaints.map((c) =>
                c.id === id ? { 
                    ...c, 
                    status,
                    assignedWorkerId,
                    activityLog: [
                        ...c.activityLog,
                        {
                            id: `log-${Date.now()}`,
                            timestamp: new Date().toISOString(),
                            status,
                            actor: 'Authority',
                            note: remark || `Status updated to ${status}`
                        }
                    ]
                } : c
            ),
            workers: state.workers.map(w => {
                if (workerAssignedNow && w.id === assignedWorkerId) return { ...w, status: 'busy' };
                if (status === 'Resolved' && w.id === complaint.assignedWorkerId) return { ...w, status: 'available' };
                return w;
            })
        }));
    },
    updateComplaintPriority: (id, priority) =>
        set((state) => ({
            complaints: state.complaints.map((c) =>
                c.id === id ? { ...c, priority } : c
            ),
        })),
    upvoteComplaint: (id, userPhone) =>
        set((state) => ({
            complaints: state.complaints.map((c) =>
                c.id === id && !c.upvotedBy.includes(userPhone)
                    ? { ...c, upvotes: c.upvotes + 1, upvotedBy: [...c.upvotedBy, userPhone] }
                    : c
            ),
        })),
    simulateAuthorityUpdate: () => {
        const { complaints } = get();
        const pending = complaints.find((c) => c.status === 'Pending');
        if (!pending) return;
        const newStatus: ComplaintStatus = Math.random() > 0.5 ? 'In Review' : 'Resolved';
        get().updateComplaintStatus(pending.id, newStatus);
    },

    // Notifications
    notifications: [],
    addNotification: (notification) => {
        if ('Notification' in window && Notification.permission === 'granted') {
            try {
                new Notification('Nila System Update', { body: notification.message, icon: '/favicon.ico' });
            } catch (e) {
                console.error('Notification failed', e);
            }
        }
        set((state) => ({
            notifications: [
                {
                    ...notification,
                    id: `notif-${Date.now()}`,
                    timestamp: new Date().toISOString(),
                    isRead: false,
                },
                ...state.notifications,
            ],
        }));
    },
    markNotificationsRead: () =>
        set((state) => ({
            notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        })),

    civicAnnouncements: SEED_ANNOUNCEMENTS,

    // Chat
    chatHistory: [],
    addChatMessage: (msg) =>
        set((state) => ({
            chatHistory: [
                ...state.chatHistory,
                {
                    ...msg,
                    id: `msg-${Date.now()}`,
                    timestamp: new Date().toISOString(),
                },
            ],
        })),
    clearChat: () => set({ chatHistory: [] }),

    // Workers
    workers: SEED_WORKERS,
    assignWorkerToComplaint: (complaintId, workerId) =>
        set((state) => {
            const complaint = state.complaints.find(c => c.id === complaintId);
            const oldWorkerId = complaint?.assignedWorkerId;
            return {
                complaints: state.complaints.map((c) =>
                    c.id === complaintId ? { ...c, assignedWorkerId: workerId, status: c.status === 'Pending' ? 'In Review' : c.status } : c
                ),
                workers: state.workers.map(w => {
                    if (w.id === workerId) return { ...w, status: 'busy' };
                    if (oldWorkerId && w.id === oldWorkerId) return { ...w, status: 'available' };
                    return w;
                })
            };
        }),

    // Legacy compatibility
    get reportedIssues() {
        return get().complaints;
    },
    addIssue: (issue) => {
        set((state) => ({
            complaints: [
                ...state.complaints,
                {
                    id: `issue-${Date.now()}`,
                    name: state.userProfile.name,
                    phone: state.userProfile.phone || `+91 ${Math.floor(1000000000 + Math.random() * 9000000000)}`,
                    description: issue.description,
                    lat: issue.lat,
                    lng: issue.lng,
                    photoUrls: issue.photoUrls || [],
                    status: 'Pending',
                    timestamp: new Date().toISOString(),
                    category: analyzeCategory(issue.description),
                    priority: analyzePriority(issue.description),
                    isAnonymous: false,
                    upvotes: 0,
                    upvotedBy: [],
                    activityLog: [{
                        id: `log-${Date.now()}`,
                        timestamp: new Date().toISOString(),
                        status: 'Pending',
                        actor: 'Citizen',
                        note: 'Issue submitted via Quick Report'
                    }],
                },
            ],
        }));
    },
}), { name: 'nila-app-storage' }));
