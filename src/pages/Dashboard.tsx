
import { Headset, ShieldCheck } from "lucide-react";

import { useState } from "react";

import SideNav from "../components/side-nav";
import TopNav from "../components/top-nav";

export default function Dashboard() {
    const [openSidebar, setOpenSidebar] = useState(false);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex">
            <SideNav
                openSidebar={openSidebar}
                setOpenSidebar={setOpenSidebar}
            />

            <main className="flex-1 min-w-0">
                <TopNav
                    openSidebar={openSidebar}
                    setOpenSidebar={setOpenSidebar}
                />

                <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6">
                    <div className="w-full max-w-3xl text-center">
                        <div className="relative mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-600 to-indigo-700 shadow-xl shadow-blue-200">
                            <Headset
                                size={44}
                                strokeWidth={1.7}
                                className="text-white"
                            />

                            <div className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-xl border-4 border-white bg-emerald-500">
                                <ShieldCheck
                                    size={18}
                                    className="text-white"
                                />
                            </div>
                        </div>

                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-blue-600">
                            Madina Support
                        </p>

                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 sm:text-5xl">
                            Madina Support Dashboard
                        </h1>

                        <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600" />

                        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
                            Welcome to Madina Support Management System.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
