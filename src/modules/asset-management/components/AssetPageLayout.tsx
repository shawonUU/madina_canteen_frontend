import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import SideNav from "../../../components/side-nav";
import TopNav from "../../../components/top-nav";

type PageIcon = LucideIcon;

interface AssetPageLayoutProps {
    title: string;
    subtitle: string;
    icon: PageIcon;
    action?: ReactNode;
    children: ReactNode;
}

export default function AssetPageLayout({
    title,
    subtitle,
    icon: Icon,
    action,
    children,
}: AssetPageLayoutProps) {
    const [openSidebar, setOpenSidebar] = useState(false);

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-100 via-white to-indigo-100">
            <SideNav openSidebar={openSidebar} setOpenSidebar={setOpenSidebar} />

            <main className="min-w-0 flex-1">
                <TopNav openSidebar={openSidebar} setOpenSidebar={setOpenSidebar} />

                <div className="px-3 py-4 sm:px-5 sm:py-5 lg:px-7">
                    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
                                <Icon size={21} />
                            </div>
                            <div className="min-w-0">
                                <h1 className="truncate text-xl font-black text-slate-800 sm:text-2xl">
                                    {title}
                                </h1>
                                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                                    {subtitle}
                                </p>
                            </div>
                        </div>

                        {action ? <div className="w-full sm:w-auto">{action}</div> : null}
                    </div>

                    {children}
                </div>
            </main>
        </div>
    );
}
