"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MobileSettings() {
    const router = useRouter();

    // State
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [biometricEnabled, setBiometricEnabled] = useState(false);
    const [checkingUpdate, setCheckingUpdate] = useState(false);
    const [updateStatus, setUpdateStatus] = useState("");

    // Password Change State
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

    // Load persisted settings
    useEffect(() => {
        const savedSound = localStorage.getItem("settings_sound");
        const savedBio = localStorage.getItem("settings_biometric");
        if (savedSound !== null) setSoundEnabled(savedSound === "true");
        if (savedBio !== null) setBiometricEnabled(savedBio === "true");
    }, []);

    // Toggle Handlers
    const toggleSound = () => {
        const newState = !soundEnabled;
        setSoundEnabled(newState);
        localStorage.setItem("settings_sound", String(newState));
    };

    const toggleBiometric = () => {
        const newState = !biometricEnabled;
        setBiometricEnabled(newState);
        localStorage.setItem("settings_biometric", String(newState));
    };

    const handleLogout = async () => {
        try {
            // Attempt to call API logout
            const tokenMatch = document.cookie.match(new RegExp('(^| )auth_token=([^;]+)'));
            const token = tokenMatch ? tokenMatch[2] : null;

            if (token) {
                await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/logout`, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Accept": "application/json",
                    },
                });
            }
        } catch (error) {
            console.error("Logout failed", error);
        } finally {
            // Clear all cookies
            document.cookie = "auth_token=; path=/; max-age=0";
            document.cookie = "user_role=; path=/; max-age=0";
            document.cookie = "user_name=; path=/; max-age=0";
            router.push("/mobile/login");
        }
    };

    const handleCheckUpdate = () => {
        setCheckingUpdate(true);
        setUpdateStatus("");
        // Simulate network check
        setTimeout(() => {
            setCheckingUpdate(false);
            const isUpdateAvailable = Math.random() > 0.8; // Randomly show update available
            if (isUpdateAvailable) {
                setUpdateStatus("New version v1.1.0 available!");
            } else {
                setUpdateStatus("App is up to date (v1.0.2)");
            }
        }, 2000);
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordLoading(true);
        setPasswordMsg({ type: "", text: "" });

        if (newPassword !== confirmPassword) {
            setPasswordMsg({ type: "error", text: "New passwords do not match." });
            setPasswordLoading(false);
            return;
        }

        try {
            const tokenMatch = document.cookie.match(new RegExp('(^| )auth_token=([^;]+)'));
            const token = tokenMatch ? tokenMatch[2] : null;

            // Use environment variable or fallback to localhost
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

            console.log("Attempting password update...");
            console.log("API URL:", apiUrl);
            // console.log("Token:", token); // Security risk: don't log full token in prod

            if (!token) {
                throw new Error("Authentication token not found. Please sign in again.");
            }

            // Call our own Next.js API route proxy instead of direct backend
            // This avoids CORS issues and ensures server-to-server communication
            const res = await fetch(`/proxy/password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    password: newPassword,
                    password_confirmation: confirmPassword
                })
            });

            console.log("Response status:", res.status);

            // Debug: Get text first to see if it's HTML error page
            const text = await res.text();
            console.log("Response body:", text.substring(0, 500)); // Log first 500 chars

            let data;
            try {
                data = JSON.parse(text);
            } catch (e) {
                throw new Error(`Server returned non-JSON response (Status ${res.status}). Likely an error page.`);
            }

            if (!res.ok) {
                // Handle specific validation errors from Laravel
                if (res.status === 422 && data.errors) {
                    const firstError = Object.values(data.errors).flat()[0];
                    throw new Error(String(firstError));
                }
                throw new Error(data.message || `Request failed with status ${res.status}`);
            }

            setPasswordMsg({ type: "success", text: "Password updated successfully!" });
            // Clear form
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            // Close accordion after delay
            setTimeout(() => {
                setShowPasswordModal(false);
                setPasswordMsg({ type: "", text: "" });
            }, 2000);

        } catch (err: any) {
            console.error("Password update error:", err);
            setPasswordMsg({ type: "error", text: err.message || "An unexpected error occurred." });
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 px-4 py-6 pb-24 text-white animate-in fade-in zoom-in duration-500 mx-auto max-w-lg relative">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Settings</h1>
                <p className="text-sm text-gray-400">Manage your app preferences</p>
            </div>

            <div className="space-y-6">
                {/* General Settings */}
                <section>
                    <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">General</h2>
                    <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/5 backdrop-blur-sm">

                        {/* Notification Sounds */}
                        <div className="flex items-center justify-between p-4 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${soundEnabled ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-700/50 text-gray-500'}`}>
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Notification Sounds</p>
                                    <p className="text-xs text-gray-400">{soundEnabled ? 'Enabled' : 'Muted'}</p>
                                </div>
                            </div>
                            <button
                                onClick={toggleSound}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${soundEnabled ? 'bg-green-500' : 'bg-gray-700'}`}
                            >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${soundEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                        </div>
                    </div>
                </section>

                {/* Security Settings */}
                <section>
                    <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Security</h2>
                    <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/5 backdrop-blur-sm">

                        {/* Biometric Login */}
                        <div className="flex items-center justify-between p-4 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${biometricEnabled ? 'bg-green-500/20 text-green-400' : 'bg-gray-700/50 text-gray-500'}`}>
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.2-2.858.59-4.18M5.55 17.55l8.932-8.931" /></svg>
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Biometric Login</p>
                                    <p className="text-xs text-gray-400">FaceID / Fingerprint</p>
                                </div>
                            </div>
                            <button
                                onClick={toggleBiometric}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${biometricEnabled ? 'bg-green-500' : 'bg-gray-700'}`}
                            >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${biometricEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                        </div>

                        {/* Change Password Trigger */}
                        <div className="border-t border-white/5 bg-white/5">
                            <button
                                onClick={() => setShowPasswordModal(!showPasswordModal)}
                                className="flex w-full items-center justify-between p-4 hover:bg-white/5 transition-colors group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/20 text-purple-400">
                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                    </div>
                                    <div className="text-left">
                                        <p className="font-medium text-sm text-gray-200 group-hover:text-white">Change Password</p>
                                        <p className="text-xs text-gray-400">Update your login credentials</p>
                                    </div>
                                </div>
                                <svg className={`h-5 w-5 text-gray-500 transition-transform duration-300 ${showPasswordModal ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </button>

                            {/* Password Form Accordion */}
                            {showPasswordModal && (
                                <div className="p-4 pt-0 animate-in slide-in-from-top-2 fade-in duration-300">
                                    <div className="rounded-xl bg-black/20 p-4 border border-white/5">
                                        {passwordMsg.text && (
                                            <div className={`mb-4 rounded-lg p-3 text-xs ${passwordMsg.type === 'error' ? 'bg-red-500/20 text-red-200' : 'bg-green-500/20 text-green-200'}`}>
                                                {passwordMsg.text}
                                            </div>
                                        )}

                                        <form onSubmit={handleChangePassword} className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-400 mb-1">Current Password</label>
                                                <input
                                                    type="password"
                                                    required
                                                    value={currentPassword}
                                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                                    className="w-full rounded-lg bg-black/40 border border-white/10 p-2.5 text-sm text-white focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 transition-all"
                                                    placeholder="••••••••"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-400 mb-1">New Password</label>
                                                <input
                                                    type="password"
                                                    required
                                                    minLength={8}
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    className="w-full rounded-lg bg-black/40 border border-white/10 p-2.5 text-sm text-white focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 transition-all"
                                                    placeholder="••••••••"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-400 mb-1">Confirm New Password</label>
                                                <input
                                                    type="password"
                                                    required
                                                    minLength={8}
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    className="w-full rounded-lg bg-black/40 border border-white/10 p-2.5 text-sm text-white focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 transition-all"
                                                    placeholder="••••••••"
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPasswordModal(false)}
                                                    className="flex-1 rounded-lg bg-white/5 py-2.5 text-xs font-medium text-gray-300 hover:bg-white/10"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={passwordLoading}
                                                    className="flex-1 rounded-lg bg-green-600 py-2.5 text-xs font-bold text-white hover:bg-green-500 disabled:opacity-50 flex items-center justify-center transition-all"
                                                >
                                                    {passwordLoading ? (
                                                        <>
                                                            <svg className="animate-spin h-3 w-3 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                            </svg>
                                                            Updating...
                                                        </>
                                                    ) : 'Update Password'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Preferences */}
                <section>
                    <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Preferences</h2>
                    <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/5 backdrop-blur-sm">

                        {/* Language - Static for now */}
                        <div className="flex items-center justify-between p-4 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/20 text-orange-400">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" /></svg>
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Language</p>
                                    <p className="text-xs text-gray-400">English (United Kingdom)</p>
                                </div>
                            </div>
                            <span className="text-xs font-bold text-gray-500 opacity-50 cursor-not-allowed">Change</span>
                        </div>
                    </div>
                </section>

                {/* Support */}
                <section>
                    <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Support</h2>
                    <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/5 backdrop-blur-sm">
                        <a href="#" className="flex w-full items-center justify-between p-4 hover:bg-white/5 transition-colors group border-b border-white/5">
                            <span className="text-sm text-gray-300">Help Center</span>
                            <svg className="h-4 w-4 text-gray-600 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                        </a>
                        <a href="mailto:support@stf.gov.lk" className="flex w-full items-center justify-between p-4 hover:bg-white/5 transition-colors group">
                            <span className="text-sm text-gray-300">Report an Issue</span>
                            <svg className="h-4 w-4 text-gray-600 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                        </a>
                    </div>
                </section>

                {/* About & Updates */}
                <section>
                    <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">About</h2>
                    <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/5 backdrop-blur-sm">

                        {/* App Version */}
                        <div className="flex items-center justify-between p-4 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-700/50 text-gray-400">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <div>
                                    <p className="font-medium text-sm">App Version</p>
                                    <p className="text-xs text-gray-400">v1.0.2 (Beta)</p>
                                </div>
                            </div>
                        </div>

                        {/* Check for Updates */}
                        <div className="p-4">
                            <button
                                onClick={handleCheckUpdate}
                                disabled={checkingUpdate}
                                className="flex w-full items-center justify-between rounded-xl bg-gray-800/50 p-3 hover:bg-gray-800 transition-all disabled:opacity-50"
                            >
                                <span className="text-sm font-medium text-gray-300">Check for Updates</span>
                                {checkingUpdate ? (
                                    <svg className="h-5 w-5 animate-spin text-green-500" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : (
                                    <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                                )}
                            </button>
                            {updateStatus && (
                                <p className={`mt-2 text-center text-xs animate-in fade-in slide-in-from-top-1 ${updateStatus.includes('available') ? 'text-green-400 font-bold' : 'text-gray-400'}`}>
                                    {updateStatus}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Sign Out Button */}
                <button
                    onClick={handleLogout}
                    className="w-full rounded-xl bg-red-600/10 p-4 text-center text-sm font-bold text-red-400 ring-1 ring-red-500/20 transition-all hover:bg-red-600/20 active:scale-95"
                >
                    Sign Out
                </button>

                <p className="text-center text-[10px] text-gray-600">
                    &copy; 2026 Special Task Force. All rights reserved.
                </p>
            </div>
        </div>
    );
}
