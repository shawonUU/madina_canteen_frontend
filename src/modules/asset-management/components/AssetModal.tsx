import { X, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type ModalIcon = LucideIcon;

interface AssetModalProps {
    title: string;
    subtitle?: string;
    icon: ModalIcon;
    onClose: () => void;
    children: ReactNode;
    footer?: ReactNode;
    maxWidth?: string;
}

export default function AssetModal({
    title,
    subtitle,
    icon: Icon,
    onClose,
    children,
    footer,
    maxWidth = "max-w-2xl",
}: AssetModalProps) {
    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 p-2 backdrop-blur-[2px] sm:p-4">
            <div className={`flex max-h-[94vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl`}>
                <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <Icon size={20} />
                        </div>
                        <div className="min-w-0">
                            <h2 className="truncate text-base font-black text-slate-800 sm:text-lg">{title}</h2>
                            {subtitle ? <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p> : null}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Close modal"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="min-h-0 overflow-y-auto px-4 py-5 sm:px-6">{children}</div>

                {footer ? <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-4 py-4 sm:flex-row sm:justify-end sm:px-6">{footer}</div> : null}
            </div>
        </div>
    );
}
