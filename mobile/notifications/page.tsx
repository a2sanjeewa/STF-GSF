"use client";

import { useState } from "react";

export default function MobileNotifications() {
    // Dummy Data
    const [notifications, setNotifications] = useState([
        {
            id: 1,
            title: "Shift Roster Updated",
            body: "The shift roster for next week has been published. Please check your assigned duties.",
            type: "info",
            is_read: false,
            time: "10 min ago",
            icon: "Calendar"
        },
        {
            id: 2,
            title: "Weaponry Inspection",
            body: "Annual weaponry inspection is scheduled for tomorrow at 0800 hours at the main armory.",
            type: "alert",
            is_read: false,
            time: "1 hour ago",
            icon: "Target"
        },
        {
            id: 3,
            title: "Leave Approved",
            body: "Your leave request for 25th Oct has been approved by the commanding officer.",
            type: "success",
            is_read: true,
            time: "Yesterday",
            icon: "Check"
        },
        {
            id: 4,
            title: "Emergency Alert Drill",
            body: "This is a test of the emergency alert system. No action is required.",
            type: "warning",
            is_read: true,
            time: "2 days ago",
            icon: "Alert"
        },
        {
            id: 5,
            title: "New Policy Update",
            body: "A new policy regarding uniform regulations has been uploaded to the portal.",
            type: "info",
            is_read: true,
            time: "3 days ago",
            icon: "File"
        }
    ]);

    const markAllRead = () => {
        setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    };

    const getIcon = (type: string) => {
        switch (type) {
            case "alert": return (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/20 text-red-400 ring-1 ring-red-500/30">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                </div>
            );
            case "success": return (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/20 text-green-400 ring-1 ring-green-500/30">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </div>
            );
            case "warning": return (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/30">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
            );
            default: return (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20 text-blue-400 ring-1 ring-blue-500/30">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
            );
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 px-4 py-6 pb-24 text-white animate-in fade-in zoom-in duration-500 mx-auto max-w-lg">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Notifications</h1>
                    <p className="text-sm text-gray-400">Stay updated with latest alerts</p>
                </div>
                <button
                    onClick={markAllRead}
                    className="rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-all ring-1 ring-white/10"
                >
                    Mark all read
                </button>
            </div>

            {/* Notification List */}
            <div className="space-y-3">
                {notifications.map((notification, index) => (
                    <div
                        key={notification.id}
                        className={`group relative overflow-hidden rounded-2xl border p-4 transition-all hover:bg-white/5 ${notification.is_read
                            ? "border-white/5 bg-white/3 opacity-70"
                            : "border-blue-500/20 bg-gradient-to-r from-blue-500/10 to-transparent shadow-lg shadow-blue-900/10"
                            }`}
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        {/* Status Indicator */}
                        {!notification.is_read && (
                            <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)] animate-pulse"></div>
                        )}

                        <div className="flex gap-4">
                            <div className="shrink-0 pt-1">
                                {getIcon(notification.type)}
                            </div>
                            <div className="flex-1">
                                <div className="flex flex-col gap-1">
                                    <h3 className={`text-sm font-semibold ${notification.is_read ? 'text-gray-300' : 'text-white'}`}>
                                        {notification.title}
                                    </h3>
                                    <p className="text-xs text-gray-400 leading-relaxed">
                                        {notification.body}
                                    </p>
                                    <span className="mt-2 inline-block font-mono text-[10px] text-gray-500">
                                        {notification.time}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 text-center">
                <p className="text-xs text-gray-600">No more notifications</p>
            </div>
        </div>
    );
}
