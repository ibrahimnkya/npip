import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { DashboardTopbar } from "@/components/dashboard/DashboardTopbar";
import { ReactNode, Suspense } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <SidebarProvider>
            <div className="flex h-screen w-full bg-gradient-to-b from-white via-[#007EA7]/2 to-white overflow-hidden font-sans relative">
                {/* Background Grid Mesh */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#003459_1px,transparent_1px),linear-gradient(to_bottom,#003459_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.02] pointer-events-none" />

                {/* Ambient Glows */}
                <div className="absolute top-[-10%] left-[-5%] w-[400px] h-[400px] bg-[#007EA7]/4 rounded-full blur-[100px] pointer-events-none" />
                <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] bg-[#003459]/4 rounded-full blur-[110px] pointer-events-none" />

                <Suspense fallback={<div className="w-64 bg-[#0F172A]" />}>
                    <AppSidebar />
                </Suspense>
                <SidebarInset className="flex-1 overflow-hidden flex flex-col bg-transparent relative z-10">
                    <DashboardTopbar />
                    <main className="flex-1 overflow-auto relative z-10">
                        <div className="w-full max-w-[1800px] mx-auto p-4 md:p-6 lg:p-8 pt-4">
                            {children}
                        </div>
                    </main>
                </SidebarInset>
            </div>
        </SidebarProvider>
    );
}