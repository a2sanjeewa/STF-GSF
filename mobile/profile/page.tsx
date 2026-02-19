"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import CustomDropdown from "@/components/ui/CustomDropdown";

interface Weapon {
    id: number;
    type: string;
    number: string;
}

interface OfficerProfile {
    id: number;
    rank: { id: number; name: string; full_name: string };
    service_number: string;
    camp: { id: number; name: string };
    whatsapp_number: string;
    passport_number: string | null;
    passport_expiry_date: string | null;
    police_id_number: string;
    appointed_date: string;
    birthday: string;
    blood_group: string;
    driving_license_number: string | null;
    driving_license_expiry_date: string | null;
    gender: string | null;
    private_address: string | null;
    weapons: Weapon[];
}

interface User {
    id: number;
    name: string;
    email: string;
    nic: string;
    role: string;
    officer_profile: OfficerProfile;
}

export default function MobileProfile() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'official' | 'personal' | 'assets'>('official');
    const [editingSection, setEditingSection] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState<any>({});
    const [newWeapon, setNewWeapon] = useState({ type: "", number: "" });
    const [weaponSaving, setWeaponSaving] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
    const [ranks, setRanks] = useState<any[]>([]);
    const [camps, setCamps] = useState<any[]>([]);

    useEffect(() => {
        fetchProfile();
        fetchOptions();
    }, []);

    // Auto-clear messages
    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage(null);
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    const fetchOptions = async () => {
        try {
            const token = Cookies.get("auth_token");
            if (!token) return;

            const [ranksRes, campsRes] = await Promise.all([
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ranks`, { headers: { Authorization: `Bearer ${token}` } }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/camps`, { headers: { Authorization: `Bearer ${token}` } })
            ]);

            if (ranksRes.ok) setRanks(await ranksRes.json());
            if (campsRes.ok) setCamps(await campsRes.json());
        } catch (e) {
            console.error("Failed to fetch options", e);
        }
    };

    const fetchProfile = async () => {
        try {
            const token = Cookies.get("auth_token");
            if (!token) {
                router.push("/mobile/login");
                return;
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profile`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Failed to fetch profile (Status: ${response.status})`);
            }

            const data = await response.json();
            setUser(data);
            setFormData({
                ...data.officer_profile,
                name: data.name,
                email: data.email,
                nic: data.nic,
                rank_id: data.officer_profile.rank.id,
                camp_id: data.officer_profile.camp.id,
            });
        } catch (error: any) {
            console.error(error);
            setMessage({ text: error.message || "Failed to load profile.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev: any) => ({ ...prev, [name]: value }));
    };

    const handleEdit = (section: string) => {
        setEditingSection(section);
        setMessage(null);
        // Reset form data to current user data when starting edit to ensure clean slate
        if (user && user.officer_profile) {
            setFormData({
                ...user.officer_profile,
                name: user.name,
                email: user.email,
                nic: user.nic,
                rank_id: user.officer_profile.rank.id,
                camp_id: user.officer_profile.camp.id,
            });
        }
    };

    const handleCancel = () => {
        setEditingSection(null);
        if (user && user.officer_profile) {
            setFormData({
                ...user.officer_profile,
                name: user.name,
                email: user.email,
                nic: user.nic,
                rank_id: user.officer_profile.rank.id,
                camp_id: user.officer_profile.camp.id,
            });
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage(null);
        try {
            const token = Cookies.get("auth_token");
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profile/details`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to update profile");
            }

            const updatedUser = await response.json();
            setUser(updatedUser);
            setFormData({
                ...updatedUser.officer_profile,
                name: updatedUser.name,
                email: updatedUser.email,
                nic: updatedUser.nic,
                rank_id: updatedUser.officer_profile.rank.id,
                camp_id: updatedUser.officer_profile.camp.id,
            });
            setEditingSection(null);
            setMessage({ text: "Profile updated successfully!", type: "success" });
        } catch (error: any) {
            console.error(error);
            setMessage({ text: error.message, type: "error" });
        } finally {
            setSaving(false);
        }
    };

    const handleAddWeapon = async () => {
        if (!newWeapon.type || !newWeapon.number) return;
        setWeaponSaving(true);
        setMessage(null);
        try {
            const token = Cookies.get("auth_token");
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profile/weapons`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
                body: JSON.stringify(newWeapon),
            });

            if (!response.ok) throw new Error("Failed to add weapon");

            const updatedUser = await response.json();
            setUser(updatedUser);
            setNewWeapon({ type: "", number: "" });
            setMessage({ text: "Weapon added successfully!", type: "success" });
        } catch (error: any) {
            console.error(error);
            setMessage({ text: error.message, type: "error" });
        } finally {
            setWeaponSaving(false);
        }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">Loading...</div>;
    }

    if (!user || (user && !user.officer_profile)) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 text-white px-6 text-center">
                <div className="mb-4 p-4 rounded-full bg-red-500/20 text-red-400">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <h2 className="text-xl font-bold mb-2">Profile Not Found</h2>
                <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
                    {message?.text || "We couldn't load your officer profile information. Please ensure you are logged in correctly."}
                </p>
                <div className="flex space-x-3 w-full max-w-xs">
                    <button
                        onClick={() => router.push('/mobile/login')}
                        className="flex-1 py-3 px-4 bg-gray-800 rounded-xl text-sm font-bold text-gray-300 hover:bg-gray-700 transition"
                    >
                        Head to Login
                    </button>
                    <button
                        onClick={() => { setLoading(true); fetchProfile(); }}
                        className="flex-1 py-3 px-4 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-500 transition shadow-lg shadow-blue-900/20"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const { officer_profile } = user;

    const getNameWithInitials = (fullName: string) => {
        const parts = fullName.trim().split(" ");
        if (parts.length === 1) return fullName;
        const lastName = parts.pop();
        const initials = parts.map(p => p.charAt(0).toUpperCase() + ".").join(" ");
        return `${initials} ${lastName}`;
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return "N/A";
        // If dateString includes time, take only the date part
        const datePart = dateString.split("T")[0];
        // For input type="date", the value should be in "YYYY-MM-DD" format
        return datePart;
    };

    return (
        <div className="min-h-screen bg-gray-950 text-white pb-24">
            {/* Premium Hero Section */}
            <div className="relative mb-6 pb-8 bg-gray-900 overflow-hidden rounded-b-[3rem] shadow-2xl border-b border-white/5">
                {/* Dynamic Background */}
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-gray-900 to-black opacity-90"></div>
                    <div className="absolute top-[-50%] left-[-20%] w-[80%] h-[80%] bg-blue-600/20 rounded-full blur-[120px] mix-blend-screen animate-pulse-slow"></div>
                    <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-purple-600/10 rounded-full blur-[100px] mix-blend-screen"></div>
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay"></div>
                </div>

                <div className="relative z-10 pt-10 px-6 flex flex-col items-center">
                    {/* Avatar Container */}
                    <div className="relative mb-5 group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full opacity-75 blur group-hover:opacity-100 transition duration-500 animate-tilt"></div>
                        <div className="relative w-28 h-28 rounded-full p-1 bg-gray-900 ring-4 ring-gray-900 shadow-xl">
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-4xl font-bold text-white overflow-hidden relative">
                                <span className="relative z-10">{user.name.charAt(0)}</span>
                                <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 to-transparent"></div>
                            </div>
                        </div>
                        {/* Verified Badge */}
                        <div className="absolute bottom-1 right-1 bg-blue-500 text-white p-1.5 rounded-full border-4 border-gray-900 shadow-lg">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    </div>

                    {/* User Details */}
                    <div className="text-center mb-6">
                        <h1 className="text-2xl font-bold text-white tracking-tight mb-2 drop-shadow-lg">
                            {getNameWithInitials(user.name)}
                        </h1>
                        <div className="inline-flex items-center bg-gray-950/40 backdrop-blur-xl border border-white/10 rounded-full overflow-hidden shadow-2xl ring-1 ring-white/5 mx-auto">
                            <div className="px-4 py-1.5 bg-blue-600/20 text-blue-400 text-[10px] font-black uppercase tracking-widest border-r border-white/10 flex items-center">
                                <span className="w-1 h-1 bg-blue-400 rounded-full mr-2 shadow-[0_0_5px_rgba(96,165,250,0.8)] animate-pulse"></span>
                                {officer_profile.rank.full_name}
                            </div>
                            <div className="px-4 py-1.5 text-blue-100 text-[10px] font-mono font-bold tracking-[0.2em] bg-white/5">
                                {officer_profile.service_number}
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/5 flex flex-col items-center hover:bg-white/10 transition-all duration-300 group">
                            <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                                <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                            </div>
                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">Camp</span>
                            <span className="text-xs font-bold text-gray-200 text-center leading-tight">{officer_profile.camp.name}</span>
                        </div>
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/5 flex flex-col items-center hover:bg-white/10 transition-all duration-300 group">
                            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                                <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">Appointed</span>
                            <span className="text-xs font-bold text-gray-200 text-center leading-tight">{formatDate(officer_profile.appointed_date)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="px-4 mb-4">
                <div className="bg-gray-900/50 p-1 rounded-xl flex space-x-1 border border-white/5">
                    <TabButton
                        label="Official"
                        isActive={activeTab === 'official'}
                        onClick={() => { setActiveTab('official'); setEditingSection(null); }}
                    />
                    <TabButton
                        label="Personal"
                        isActive={activeTab === 'personal'}
                        onClick={() => { setActiveTab('personal'); setEditingSection(null); }}
                    />
                    <TabButton
                        label="Assets"
                        isActive={activeTab === 'assets'}
                        onClick={() => { setActiveTab('assets'); setEditingSection(null); }}
                    />
                </div>
            </div>

            <div className="px-4 space-y-4">
                {message && (
                    <div className={`p-3 rounded-xl text-xs text-center font-medium ${message.type === "success" ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                        {message.text}
                    </div>
                )}

                {activeTab === 'official' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <ProfileSection
                            title="Service Information"
                            editing={editingSection === 'service'}
                            onEdit={() => handleEdit('service')}
                            onSave={handleSave}
                            onCancel={handleCancel}
                            saving={saving}
                        >
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Rank</label>
                                    {editingSection === 'service' ? (
                                        <CustomDropdown
                                            label=""
                                            options={ranks.map(r => ({ label: r.name, value: r.id }))}
                                            value={formData.rank_id}
                                            onChange={(val) => setFormData((prev: any) => ({ ...prev, rank_id: val }))}
                                            searchable
                                            placeholder="Select Rank"
                                        />
                                    ) : (
                                        <p className="text-sm font-bold text-gray-100">{officer_profile.rank.full_name}</p>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Camp</label>
                                    {editingSection === 'service' ? (
                                        <CustomDropdown
                                            label=""
                                            options={camps.map(c => ({ label: c.name, value: c.id }))}
                                            value={formData.camp_id}
                                            onChange={(val) => setFormData((prev: any) => ({ ...prev, camp_id: val }))}
                                            searchable
                                            placeholder="Select Camp"
                                        />
                                    ) : (
                                        <p className="text-sm font-bold text-gray-100">{officer_profile.camp.name}</p>
                                    )}
                                </div>
                            </div>
                            <DetailField label="Service No" name="service_number" value={formData.service_number} editing={editingSection === 'service'} onChange={handleInputChange} />
                            <DetailField label="Police ID" name="police_id_number" value={formData.police_id_number} editing={editingSection === 'service'} onChange={handleInputChange} />
                            <DetailField label="Appointed Date" name="appointed_date" value={formatDate(formData.appointed_date)} editing={editingSection === 'service'} onChange={handleInputChange} type="date" />
                        </ProfileSection>

                        <ProfileSection
                            title="Contact Information"
                            editing={editingSection === 'contact'}
                            onEdit={() => handleEdit('contact')}
                            onSave={handleSave}
                            onCancel={handleCancel}
                            saving={saving}
                        >
                            <DetailField label="Whatsapp Number" name="whatsapp_number" value={formData.whatsapp_number} editing={editingSection === 'contact'} onChange={handleInputChange} type="tel" />
                            <DetailField label="Email" name="email" value={formData.email} editing={editingSection === 'contact'} onChange={handleInputChange} type="email" />
                        </ProfileSection>
                    </div>
                )}

                {activeTab === 'personal' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <ProfileSection
                            title="Personal Information"
                            editing={editingSection === 'personal'}
                            onEdit={() => handleEdit('personal')}
                            onSave={handleSave}
                            onCancel={handleCancel}
                            saving={saving}
                        >
                            <DetailField label="Full Name" name="name" value={formData.name} editing={editingSection === 'personal'} onChange={handleInputChange} />
                            <DetailField label="NIC" name="nic" value={formData.nic} editing={editingSection === 'personal'} onChange={handleInputChange} />
                            <div className="grid grid-cols-2 gap-4">
                                <DetailField label="Blood Group" name="blood_group" value={formData.blood_group} editing={editingSection === 'personal'} onChange={handleInputChange} type="select" options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']} />
                                <DetailField label="Birthday" name="birthday" value={formatDate(formData.birthday as string)} editing={editingSection === 'personal'} onChange={handleInputChange} type="date" />
                            </div>
                        </ProfileSection>

                        <ProfileSection
                            title="Other Personal Details"
                            editing={editingSection === 'other'}
                            onEdit={() => handleEdit('other')}
                            onSave={handleSave}
                            onCancel={handleCancel}
                            saving={saving}
                        >
                            <div className="flex flex-col space-y-4">
                                <DetailField label="Gender" name="gender" value={formData.gender} editing={editingSection === 'other'} onChange={handleInputChange} type="select" options={['Male', 'Female']} />
                                <DetailField label="Private Address" name="private_address" value={formData.private_address} editing={editingSection === 'other'} onChange={handleInputChange} type="textarea" />
                            </div>
                            <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/5">
                                <DetailField label="Driving License No" name="driving_license_number" value={formData.driving_license_number} editing={editingSection === 'other'} onChange={handleInputChange} />
                                <DetailField label="License Expiry" name="driving_license_expiry_date" value={formatDate(formData.driving_license_expiry_date as string)} editing={editingSection === 'other'} onChange={handleInputChange} type="date" />
                            </div>
                        </ProfileSection>
                    </div>
                )}

                {activeTab === 'assets' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <ProfileSection
                            title="Passport Information"
                            editing={editingSection === 'passport'}
                            onEdit={() => handleEdit('passport')}
                            onSave={handleSave}
                            onCancel={handleCancel}
                            saving={saving}
                        >
                            <div className="grid grid-cols-2 gap-4">
                                <DetailField label="Passport Number" name="passport_number" value={formData.passport_number} editing={editingSection === 'passport'} onChange={handleInputChange} />
                                <DetailField label="Expiry Date" name="passport_expiry_date" value={formatDate(formData.passport_expiry_date as string)} editing={editingSection === 'passport'} onChange={handleInputChange} type="date" />
                            </div>
                        </ProfileSection>

                        {/* Weapons Section */}
                        {/* Weapons Section */}
                        <div className="bg-gray-900/60 backdrop-blur-md rounded-2xl p-5 border border-white/5 relative z-10">
                            <h3 className="text-blue-400 text-xs font-bold uppercase tracking-[2px] mb-4 flex items-center">
                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></span>
                                Issued Weapons
                            </h3>

                            <div className="space-y-3 mb-6">
                                {officer_profile.weapons && officer_profile.weapons.length > 0 ? (
                                    officer_profile.weapons.map(w => (
                                        <div key={w.id} className="bg-black/30 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                                            <div>
                                                <p className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Weapon Type</p>
                                                <p className="text-sm font-bold text-gray-100">{w.type}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Serial Number</p>
                                                <p className="text-sm font-mono text-blue-300">{w.number}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-gray-600 text-xs italic py-2">No weapons issued.</p>
                                )}
                            </div>

                            <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-4 space-y-4 relative z-30">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Weapon Type</label>
                                        <CustomDropdown
                                            label=""
                                            options={["T-56", "Pistol (9mm)", "MP5", "SLR", "Shotgun", "Revolver"]}
                                            value={newWeapon.type}
                                            onChange={(val) => setNewWeapon(prev => ({ ...prev, type: val }))}
                                            searchable
                                            placeholder="Select Type"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Serial Number</label>
                                        <input
                                            type="text"
                                            placeholder="Serial No"
                                            value={newWeapon.number}
                                            onChange={(e) => setNewWeapon(prev => ({ ...prev, number: e.target.value }))}
                                            className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-blue-500/50"
                                        />
                                    </div>
                                </div>
                                <button
                                    onClick={handleAddWeapon}
                                    disabled={weaponSaving || !newWeapon.type || !newWeapon.number}
                                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-900/20 active:scale-95"
                                >
                                    {weaponSaving ? "Adding..." : "Add Weapon"}
                                </button>
                            </div>
                        </div>

                        {/* Decorative Weapon Card */}
                        <div className="relative z-0 h-48 rounded-2xl overflow-hidden shadow-2xl border border-white/10 group">
                            {/* Background Image */}
                            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1595590424283-b8f17842773f?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-40 group-hover:opacity-50 transition-all duration-500 transform group-hover:scale-105"></div>
                            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-900/50 to-transparent"></div>

                            <div className="absolute bottom-0 left-0 p-5 w-full">
                                <div className="flex items-center space-x-2 mb-1">
                                    <span className="w-8 h-0.5 bg-blue-500"></span>
                                    <p className="text-blue-400 text-[10px] font-bold uppercase tracking-[3px]">Tactical Gear</p>
                                </div>
                                <h3 className="text-2xl font-bold text-white leading-none mb-1">SPECIAL TASK FORCE</h3>
                                <p className="text-gray-400 text-xs max-w-[80%]">Advanced weaponry and tactical equipment management.</p>
                            </div>

                            {/* Decorative Elements */}
                            <div className="absolute top-4 right-4 flex space-x-1">
                                <div className="w-1 h-1 bg-white/20 rounded-full"></div>
                                <div className="w-1 h-1 bg-white/20 rounded-full"></div>
                                <div className="w-1 h-1 bg-white/20 rounded-full"></div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function TabButton({ label, isActive, onClick }: { label: string; isActive: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 ${isActive
                ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50"
                : "text-gray-400 hover:bg-white/5"
                }`}
        >
            {label}
        </button>
    );
}

interface ProfileSectionProps {
    title: string;
    children: React.ReactNode;
    editing: boolean;
    onEdit?: () => void;
    onSave?: () => void;
    onCancel?: () => void;
    saving?: boolean;
}

function ProfileSection({ title, children, editing, onEdit, onSave, onCancel, saving }: ProfileSectionProps) {
    return (
        <div className={`bg-gray-900/60 backdrop-blur-md rounded-2xl p-5 border border-white/5 relative transition-all duration-300 ${editing ? 'z-30 ring-1 ring-blue-500/20 shadow-xl shadow-black/50' : ''}`}>
            <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2">
                <h3 className="text-gray-400 text-xs font-bold uppercase tracking-[2px]">{title}</h3>
                {!editing && onEdit && (
                    <button onClick={onEdit} className="text-[10px] font-bold text-blue-400 uppercase tracking-wider bg-blue-500/10 px-2 py-1 rounded-md hover:bg-blue-500/20 transition-all">Edit</button>
                )}
            </div>
            <div className="space-y-4">
                {children}
            </div>
            {editing && onSave && onCancel && (
                <div className="flex space-x-3 pt-4 mt-4 border-t border-white/5 animate-in fade-in slide-in-from-top-2">
                    <button onClick={onCancel} className="flex-1 bg-gray-800 text-gray-300 font-bold py-2.5 rounded-xl active:scale-95 transition-all text-xs">
                        Cancel
                    </button>
                    <button onClick={onSave} disabled={saving} className="flex-1 bg-blue-600 text-white font-bold py-2.5 px-6 rounded-xl active:scale-95 transition-all shadow-lg shadow-blue-900/20 text-xs flex items-center justify-center">
                        {saving ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" /> : null}
                        {saving ? "Saving..." : "Save"}
                    </button>
                </div>
            )}
        </div>
    );
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">{label}</span>
            <span className="text-sm text-gray-200 font-medium">{value || "N/A"}</span>
        </div>
    );
}

function DetailField({ label, name, value, editing, onChange, type = "text", options = [] }: any) {
    if (!editing) return <DetailRow label={label} value={value} />;

    return (
        <div className="space-y-1">
            {type === "select" ? (
                <>
                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{label}</label>
                    <CustomDropdown
                        label=""
                        options={options}
                        value={value}
                        onChange={(val) => onChange({ target: { name, value: val } })}
                        searchable
                        placeholder={`Select ${label}`}
                    />
                </>
            ) : type === "textarea" ? (
                <>
                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{label}</label>
                    <textarea name={name} value={value || ""} onChange={onChange} className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-blue-500/50 transition-all min-h-[60px]" />
                </>
            ) : type === "date" ? (
                <>
                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{label}</label>
                    <div className="relative">
                        <input
                            type="date"
                            name={name}
                            value={value || ""}
                            onChange={onChange}
                            className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-blue-500/50 transition-all appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full"
                        />
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-gray-400">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{label}</label>
                    <input type={type} name={name} value={value || ""} onChange={onChange} className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-blue-500/50 transition-all" />
                </>
            )}
        </div>
    );
}
