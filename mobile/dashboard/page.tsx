"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface OfficerProfile {
    service_number: string;
    rank?: {
        name: string;
        full_name?: string;
    };
}

interface User {
    name: string;
    email: string;
    officer_profile?: OfficerProfile;
}

export default function MobileDashboard() {
    const [user, setUser] = useState<User | null>(null);
    const [notifications, setNotifications] = useState<any[]>([]);
    const router = useRouter();

    const getCookie = (name: string) => {
        const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
        return match ? match[2] : null;
    };

    const formatNameWithInitials = (fullName: string) => {
        if (!fullName) return "";
        const parts = fullName.trim().split(" ");
        if (parts.length === 1) return parts[0];
        const lastName = parts.pop();
        const initials = parts.map((p) => p[0].toUpperCase() + ".").join(" ");
        return `${initials} ${lastName}`;
    };

    useEffect(() => {
        const token = getCookie("auth_token");
        const role = getCookie("user_role");
        if (!token || role !== "officer") {
            router.push("/mobile/login");
            return;
        }

        // Fetch User Profile
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profile`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json",
            },
        })
            .then((res) => res.json())
            .then((data) => setUser(data))
            .catch(() => { });

        // Fetch notifications
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json",
            },
        })
            .then((res) => res.json())
            .then((data) => setNotifications(Array.isArray(data) ? data : []))
            .catch(() => { });
    }, [router]);

    return (
        <div className="mx-auto max-w-lg px-4 py-6 pb-24 animate-in fade-in zoom-in duration-500">
            {/* Hero Section */}
            <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-gray-900 to-green-900 shadow-2xl ring-1 ring-white/10 group">
                {/* Decorative Elements */}
                <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-green-500/10 blur-3xl group-hover:bg-green-500/20 transition-all duration-1000"></div>
                <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl group-hover:bg-blue-500/20 transition-all duration-1000"></div>

                <div className="relative flex flex-col items-center justify-center px-6 py-10 text-center">
                    {/* Logo/Badge */}
                    <div className="mb-5 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-white/10 to-white/5 shadow-xl ring-1 ring-white/20 backdrop-blur-md transform group-hover:scale-105 transition-transform duration-500">
                        <svg className="h-10 w-10 text-green-400 drop-shadow-lg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                    </div>

                    {/* Titles */}
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-green-400 drop-shadow-md">Special Task Force</h2>
                    <h1 className="mt-2 text-2xl font-black uppercase leading-none tracking-tight text-white drop-shadow-lg">
                        Gang Suppression
                        <span className="block text-3xl text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">Force</span>
                    </h1>

                    <div className="mt-4 flex items-center justify-center gap-2">
                        <div className="h-px w-8 bg-gradient-to-r from-transparent to-gray-500"></div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 opacity-80">
                            Sri Lanka
                        </p>
                        <div className="h-px w-8 bg-gradient-to-l from-transparent to-gray-500"></div>
                    </div>
                </div>
            </div>

            {/* Welcome Message & Profile Info */}
            <Link href="/mobile/profile" className="mb-8 pl-1 block active:opacity-80 transition-opacity">
                <p className="text-sm font-medium text-gray-400">Welcome back,</p>
                <div className="flex flex-col gap-1 mt-1">
                    <h2 className="text-2xl font-bold text-white leading-tight">
                        {user ? formatNameWithInitials(user.name) : "Officer"}
                    </h2>

                    {user?.officer_profile && (
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                            {user.officer_profile.rank && (
                                <span className="rounded-full bg-green-500/20 px-2.5 py-0.5 text-[11px] font-bold text-green-400 ring-1 ring-green-500/30">
                                    {user.officer_profile.rank.full_name || user.officer_profile.rank.name}
                                </span>
                            )}

                            {user.officer_profile.service_number && (
                                <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-bold text-blue-400 ring-1 ring-blue-500/30 font-mono">
                                    {user.officer_profile.service_number}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </Link>

            {/* Quick Services Grid */}
            <div className="mb-8">
                <h2 className="mb-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Quick Services</h2>
                <div className="grid grid-cols-4 gap-3">
                    {[
                        { label: "Shift Roster", icon: "Calendar", color: "bg-blue-500" },
                        { label: "Weaponry", icon: "Target", color: "bg-orange-500" },
                        { label: "Leaves", icon: "Clock", color: "bg-purple-500" },
                        { label: "Emergency", icon: "Alert", color: "bg-red-500" },
                    ].map((item, i) => (
                        <button key={i} className="group relative flex flex-col items-center gap-2 rounded-2xl bg-white/5 p-3 hover:bg-white/10 transition-all active:scale-95">
                            <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.color}/20 text-white ring-1 ring-inset ring-white/10 group-hover:scale-110 transition-transform`}>
                                {/* Icons based on label (placeholders for now) */}
                                {item.label === "Shift Roster" && (
                                    <svg className={`w-6 h-6 ${item.color.replace('bg-', 'text-')}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                )}
                                {item.label === "Weaponry" && (
                                    <svg className={`w-6 h-6 ${item.color.replace('bg-', 'text-')}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                )}
                                {item.label === "Leaves" && (
                                    <svg className={`w-6 h-6 ${item.color.replace('bg-', 'text-')}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                )}
                                {item.label === "Emergency" && (
                                    <svg className={`w-6 h-6 ${item.color.replace('bg-', 'text-')}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-gray-300 text-center leading-tight">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Recent Notifications */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Recent Alerts</h2>
                    <span className="text-xs text-green-500 hover:text-green-400 cursor-pointer font-medium">View All</span>
                </div>

                {notifications.length === 0 ? (
                    <div className="rounded-2xl border border-white/5 bg-white/5 p-8 text-center backdrop-blur-sm">
                        <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-gray-800 text-gray-500">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        </div>
                        <p className="text-sm font-medium text-gray-400">No new alerts available</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notifications.slice(0, 5).map((n: any) => (
                            <div key={n.id}
                                className={`relative overflow-hidden rounded-2xl border p-4 transition-all hover:bg-white/5 backdrop-blur-md ${n.is_read ? "border-white/5 bg-white/3 opacity-80" : "border-green-500/20 bg-gradient-to-r from-green-500/5 to-transparent"}`}>
                                <div className="flex gap-4">
                                    <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${n.is_read ? "bg-gray-500" : "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"}`}></div>
                                    <div>
                                        <p className="font-semibold text-sm text-gray-200">{n.title}</p>
                                        <p className="text-xs text-gray-400 mt-1 leading-relaxed">{n.body}</p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <span className="text-[10px] text-gray-500 font-mono">Today, 10:23 AM</span>
                                            {!n.is_read && <span className="inline-flex items-center rounded-full bg-green-500/10 px-1.5 py-0.5 text-[9px] font-medium text-green-500 ring-1 ring-inset ring-green-500/20">New</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

