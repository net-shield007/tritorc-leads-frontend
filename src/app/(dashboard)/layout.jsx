"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated, getUserRole } from "@/utils/auth";
import Header from "@/components/Header";

export default function DashboardLayout({ children }) {
    const router = useRouter();
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [role, setRole] = useState(null);

    useEffect(() => {
        if (!isAuthenticated()) {
            router.replace("/login");
        } else {
            setRole(getUserRole()); // fetch role from JWT/localStorage
            setCheckingAuth(false);
        }
    }, [router]);

    if (checkingAuth) {
        return <div className="min-h-screen bg-gray-50" />;
    }

    return (
        <div className="flex flex-col min-h-screen bg-gray-50 text-gray-900">
            <Header role={role} />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6">{children}</main>
        </div>
    );
}
