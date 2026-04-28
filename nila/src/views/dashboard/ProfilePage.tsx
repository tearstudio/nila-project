import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/useAppStore';
import { toast } from 'sonner';
import {
    ArrowLeft,
    Camera,
    CheckCircle2,
    Edit3,
    Save,
    User,
    Phone,
    Calendar,
} from 'lucide-react';

export default function ProfilePage() {
    const navigate = useNavigate();
    const { userProfile, setUserProfile, role } = useAppStore();

    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(userProfile.name);
    const [editPhone, setEditPhone] = useState(userProfile.phone);
    const [editAge, setEditAge] = useState(String(userProfile.age ?? ''));
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        setUserProfile({ photoUrl: url });
        toast.success('Profile photo updated!');
    };

    const handleSave = () => {
        if (!editName.trim()) {
            toast.error('Name cannot be empty');
            return;
        }
        setUserProfile({
            name: editName.trim(),
            phone: editPhone.trim(),
            ...(role === 'citizen' ? { age: parseInt(editAge) || userProfile.age } : {}),
        });
        setIsEditing(false);
        toast.success('Profile updated successfully!');
    };

    const handleCancel = () => {
        setEditName(userProfile.name);
        setEditPhone(userProfile.phone);
        setEditAge(String(userProfile.age ?? ''));
        setIsEditing(false);
    };

    const initials = userProfile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 max-w-lg mx-auto space-y-5 pb-28">
                {/* Back Button */}
                <Button
                    variant="ghost"
                    className="text-slate-400 hover:text-white hover:bg-slate-800 -ml-2"
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>

                {/* Profile Header Card */}
                <Card className="bg-slate-900 border-slate-800 overflow-hidden">
                    <div className="h-24 bg-gradient-to-r from-blue-900/60 to-indigo-900/60" />
                    <CardContent className="relative px-6 pb-6 pt-0">
                        {/* Avatar */}
                        <div className="relative -mt-12 mb-4 inline-block">
                            <div className="w-24 h-24 rounded-2xl border-4 border-slate-900 overflow-hidden bg-gradient-to-br from-blue-800 to-indigo-900 flex items-center justify-center shadow-xl">
                                {userProfile.photoUrl ? (
                                    <img
                                        src={userProfile.photoUrl}
                                        alt={userProfile.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <span className="text-3xl font-black text-white">{initials}</span>
                                )}
                            </div>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center border-2 border-slate-900 transition-colors shadow-lg"
                                title="Change Photo"
                            >
                                <Camera className="h-3.5 w-3.5 text-white" />
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handlePhotoChange}
                            />
                        </div>

                        {/* Name + Verified badge */}
                        <div className="flex items-center gap-2 mb-1">
                            <h2 className="text-xl font-bold text-white">{userProfile.name}</h2>
                            {userProfile.isVerified && (
                                <div className="flex items-center gap-1 bg-green-900/40 border border-green-700 rounded-full px-2 py-0.5">
                                    <CheckCircle2 className="h-3 w-3 text-green-400" />
                                    <span className="text-[10px] font-semibold text-green-400">Verified</span>
                                </div>
                            )}
                        </div>
                        <p className="text-sm text-slate-400">{userProfile.phone}</p>

                        {/* Edit / Save Buttons */}
                        <div className="mt-4">
                            {isEditing ? (
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        className="bg-green-600 hover:bg-green-500 text-white"
                                        onClick={handleSave}
                                    >
                                        <Save className="mr-1.5 h-3.5 w-3.5" />
                                        Save Changes
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-slate-700 text-slate-300"
                                        onClick={handleCancel}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                                    onClick={() => setIsEditing(true)}
                                >
                                    <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                                    Edit Profile
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Details Card */}
                <Card className="bg-slate-900 border-slate-800">
                    <CardContent className="p-5 space-y-4">
                        {/* Name */}
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-blue-900/30 flex items-center justify-center shrink-0">
                                <User className="h-4 w-4 text-blue-400" />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-slate-500 mb-1">Full Name</p>
                                {isEditing ? (
                                    <input
                                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                    />
                                ) : (
                                    <p className="text-sm font-medium text-white">{userProfile.name}</p>
                                )}
                            </div>
                        </div>

                        <div className="border-t border-slate-800" />

                        {/* Phone */}
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-green-900/30 flex items-center justify-center shrink-0">
                                <Phone className="h-4 w-4 text-green-400" />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-slate-500 mb-1">Phone Number</p>
                                {isEditing ? (
                                    <input
                                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                        value={editPhone}
                                        onChange={(e) => setEditPhone(e.target.value)}
                                    />
                                ) : (
                                    <p className="text-sm font-medium text-white">{userProfile.phone}</p>
                                )}
                            </div>
                        </div>

                        {role === 'citizen' && (
                            <>
                                <div className="border-t border-slate-800" />

                                {/* Age */}
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-purple-900/30 flex items-center justify-center shrink-0">
                                        <Calendar className="h-4 w-4 text-purple-400" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-slate-500 mb-1">Age</p>
                                        {isEditing ? (
                                            <input
                                                type="number"
                                                min="1"
                                                max="120"
                                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
                                                value={editAge}
                                                onChange={(e) => setEditAge(e.target.value)}
                                            />
                                        ) : (
                                            <p className="text-sm font-medium text-white">{userProfile.age} years</p>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="border-t border-slate-800" />

                        {/* Verification Status */}
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-green-900/30 flex items-center justify-center shrink-0">
                                <CheckCircle2 className="h-4 w-4 text-green-400" />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-slate-500 mb-1">Verification Status</p>
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-green-900/40 text-green-400 border-green-700 text-xs">
                                        <CheckCircle2 className="h-3 w-3 mr-1" />
                                        {userProfile.isVerified ? 'Identity Verified' : 'Not Verified'}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
