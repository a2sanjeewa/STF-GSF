"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MobileLoginPage() {
    const [nic, setNic] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                body: JSON.stringify({
                    nic,
                    password,
                    device_name: "mobile_app",
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Login failed");
            }

            if (data.role !== "officer") {
                throw new Error("Access denied. Officer accounts only.");
            }

            // Store token and user info in cookies (middleware reads cookies)
            // Note: httpOnly cannot be set from client-side JS. Use Secure and SameSite for hardened security.
            const cookieOptions = "; path=/; max-age=86400; Secure; SameSite=Strict";
            document.cookie = `auth_token=${data.token}${cookieOptions}`;
            document.cookie = `user_role=${data.role}${cookieOptions}`;
            document.cookie = `user_name=${data.user.name}${cookieOptions}`;

            // Force full reload to ensure middleware sees the cookie
            window.location.href = "/mobile/dashboard";

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative flex h-screen w-full flex-col bg-gray-950 overflow-hidden font-sans select-none text-emerald-50/90">
            {/* Top Section: Immersive Wavy Header */}
            <div className="relative h-[38vh] w-full bg-emerald-950 overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.6)] flex-shrink-0">
                {/* Tactical Dynamic Background */}
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 via-gray-950 to-black opacity-95"></div>
                    {/* Animated Light Leaks - Neon Green */}
                    <div className="absolute top-[-20%] left-[-10%] w-[100%] h-[100%] bg-emerald-500/10 rounded-full blur-[140px] animate-pulse-slow"></div>
                    <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-green-400/5 rounded-full blur-[120px]"></div>
                    {/* High-Tech Grid Overlays */}
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.05] mix-blend-overlay"></div>
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
                </div>

                {/* Secure Branding HUD Content */}
                <div className="relative z-10 flex flex-col items-center px-6 pt-16 animate-in fade-in duration-700">
                    {/* Shield Emblem */}
                    <div className="mb-6 relative group">
                        <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full animate-pulse opacity-60"></div>
                        <div className="relative h-24 w-24 mx-auto items-center justify-center rounded-[2.5rem] bg-gray-950/90 border border-emerald-500/20 flex shadow-[0_0_40px_rgba(16,185,129,0.1)] overflow-hidden ring-1 ring-emerald-500/10 backdrop-blur-xl group-hover:ring-emerald-500/50 transition-all duration-500">
                            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-emerald-500/20 to-transparent"></div>
                            <svg className="h-12 w-12 text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.8)] group-hover:scale-110 transition-transform duration-700 ease-out" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.4} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                    </div>

                    <div className="text-center w-full px-2">
                        <p className="text-[10px] font-black text-emerald-400/70 uppercase tracking-[0.3em] mb-1">
                            Gang Suppression Force (GSF)
                        </p>
                        <h1 className="text-2xl xs:text-3xl font-black tracking-widest text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)] mb-2">
                            SPECIAL TASK FORCE
                        </h1>
                        <div className="flex items-center justify-center space-x-3 opacity-90">
                            <div className="h-px w-6 bg-emerald-500/30"></div>
                            <p className="text-[11px] font-black text-emerald-400 uppercase tracking-[.8em] pl-[.8em] drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]">
                                Sri Lanka
                            </p>
                            <div className="h-px w-6 bg-emerald-500/30"></div>
                        </div>
                    </div>
                </div>

                {/* Precision Wave Separator */}
                <div className="absolute bottom-[-1px] left-0 w-full overflow-hidden leading-none z-20">
                    <svg className="relative block w-full h-[70px] fill-gray-950" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
                    </svg>
                </div>
            </div>

            {/* Content Section: Minimalist Login Form */}
            <div className="flex-1 bg-gray-950 px-9 pt-6 animate-in fade-in slide-in-from-bottom-12 duration-1000 relative z-10 flex flex-col h-full overflow-hidden">
                <div className="max-w-sm mx-auto w-full flex flex-col h-full justify-center pb-12">
                    <div className="space-y-8">
                        <div className="mb-8 relative">
                            <h2 className="text-4xl font-extrabold text-white mb-2.5 tracking-tight">Sign in</h2>
                            <div className="absolute -bottom-1 left-0 w-16 h-1.5 bg-gradient-to-r from-emerald-600 to-transparent rounded-full shadow-[0_0_15px_rgba(16,185,129,0.6)]"></div>
                        </div>

                        {error && (
                            <div className="mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 p-4 flex items-center space-x-3.5 animate-in slide-in-from-top-2">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
                                    <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor font-bold">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </div>
                                <p className="text-xs text-red-100 font-semibold tracking-wide">{error}</p>
                            </div>
                        )}

                        <form onSubmit={handleLogin} className="space-y-8">
                            {/* Tactical Underline Input: NIC */}
                            <div className="space-y-2 group">
                                <label className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] pl-0.5 group-focus-within:text-emerald-500 transition-all duration-300">NIC Number</label>
                                <div className="relative flex items-center border-b-[1.5px] border-white/5 group-focus-within:border-emerald-600 group-focus-within:shadow-[0_1px_0_0_#10b981] transition-all duration-500 py-2">
                                    <span className="absolute left-0 text-gray-400 group-focus-within:text-emerald-400 group-focus-within:scale-110 transition-all duration-300">
                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </span>
                                    <input
                                        type="text"
                                        required
                                        value={nic}
                                        onChange={(e) => setNic(e.target.value)}
                                        className="block w-full bg-transparent text-lg font-medium text-white placeholder-gray-800 outline-none pl-9 transition-all"
                                        placeholder="Enter your ID number"
                                    />
                                </div>
                            </div>

                            {/* Tactical Underline Input: Password */}
                            <div className="space-y-2 group">
                                <label className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] pl-0.5 group-focus-within:text-emerald-500 transition-all duration-300">Password</label>
                                <div className="relative flex items-center border-b-[1.5px] border-white/5 group-focus-within:border-emerald-600 group-focus-within:shadow-[0_1px_0_0_#10b981] transition-all duration-500 py-2">
                                    <span className="absolute left-0 text-gray-400 group-focus-within:text-emerald-400 group-focus-within:scale-110 transition-all duration-300">
                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </span>
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="block w-full bg-transparent text-lg font-medium text-white placeholder-gray-800 outline-none pl-9 transition-all"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="relative w-full group overflow-hidden rounded-[1.2rem] bg-emerald-600 py-4.5 text-base font-black uppercase tracking-[0.2em] text-white shadow-[0_20px_40px_-10px_rgba(16,185,129,0.4)] transition-all hover:bg-emerald-500 active:scale-[0.98] disabled:opacity-50 h-[58px]"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent pointer-events-none"></div>
                                    <span className="relative flex items-center justify-center">
                                        {loading ? (
                                            <div className="flex items-center space-x-3">
                                                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-100" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                <span className="animate-pulse">Logging in...</span>
                                            </div>
                                        ) : (
                                            "Login"
                                        )}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </main>
    );
}
