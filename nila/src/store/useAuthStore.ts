import { create } from 'zustand';

type Role = 'citizen' | 'authority' | null;

interface AuthState {
    isAuthenticated: boolean;
    role: Role;
    userPhone: string | null;
    setRole: (role: Role) => void;
    login: (phone: string, role: Role) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: false,
    role: null,
    userPhone: null,
    setRole: (role) => set({ role }),
    login: (phone, role) => set({ isAuthenticated: true, userPhone: phone, role }),
    logout: () => set({ isAuthenticated: false, role: null, userPhone: null }),
}));
