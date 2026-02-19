"use client";

import BottomNav from "@/components/mobile/BottomNav";
import { usePathname } from "next/navigation";

export default function MobileLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const isLoginPage = pathname === "/mobile/login";

    return (
        <div className="min-h-screen bg-black flex justify-center">
            <div className="w-full max-w-md bg-gray-950 min-h-screen border-x border-gray-800 shadow-2xl relative">
                <main className={isLoginPage ? "" : "pb-20"}>
                    {children}
                </main>
                {!isLoginPage && <BottomNav />}
            </div>
        </div>
    );
}
