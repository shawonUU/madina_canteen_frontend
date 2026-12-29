
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Printer, Package } from "lucide-react";
import api from "../../../services/api";
import { formatDate, statusClass } from "../helpers";
import type { Asset, AssetHistoryEvent } from "../types";

interface TrackingData {
    asset: Asset & {
        supplier_name?: string | null;
        invoice_number?: string | null;
    };
    current_assignments: Array<{
        id: number;
        code: string;
        assignment_type?: string;
        assigned_date: string;
        expected_return_date?: string | null;
        component_position?: string | { id?: number; code?: string | null; name?: string | null } | null;
        componentPosition?: { id?: number; code?: string | null; name?: string | null } | null;
        component_position_id?: number | null;
        position?: string | null;
        assigned_to_type?: string;
        assigned_to_id?: number | null;
        assigned_to_name?: string | null;
        assigned_to?: {
            type?: string;
            id?: number | null;
            name?: string | null;
            code?: string | null;
        } | null;
        field_values?: Record<string, unknown>;
        vehicle?: null | {
            name?: string;
            registration_number?: string;
        };
    }>;
    history: AssetHistoryEvent[];
}

const show = (value?: string | number | null) =>
    value === null || value === undefined || value === ""
        ? "—"
        : String(value);

const formatComponentPosition = (value: unknown): string => {
    if (value === null || value === undefined || value === "") return "—";

    if (typeof value === "string" || typeof value === "number") {
        return String(value);
    }

    if (typeof value === "object") {
        const position = value as {
            code?: string | null;
            name?: string | null;
        };
        const code = position.code?.trim();
        const name = position.name?.trim();

        if (code && name) return `${code} - ${name}`;
        if (name) return name;
        if (code) return code;
    }

    return "—";
};

const getComponentPosition = (...values: unknown[]): string => {
    for (const value of values) {
        const formatted = formatComponentPosition(value);
        if (formatted !== "—") return formatted;
    }

    return "—";
};

const formatAssignmentType = (value?: string | null) => {
    if (!value) return "—";

    return value
        .replace(/_/g, " ")
        .replace(/\b\w/g, char => char.toUpperCase());
};

export default function PublicAssetTrackingPage() {
    const { token } = useParams();
    const [data, setData] = useState<TrackingData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        api.get(`/asset-tracking/${token}`)
            .then(response => {
                if (active) {
                    setData(response.data?.data || null);
                }
            })
            .catch(e => {
                if (active) {
                    setError(
                        e?.response?.status === 404
                            ? "This asset tracking link is invalid or unavailable."
                            : "Unable to load asset information. Please try again later."
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [token]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-100">
                <div className="text-center">
                    <Package size={30} className="mx-auto text-slate-500" />
                    <p className="mt-3 text-sm font-medium text-slate-600">
                        Loading asset report...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
                <div className="w-full max-w-md border border-slate-300 bg-white p-8 text-center">
                    <Package size={35} className="mx-auto text-slate-400" />
                    <h1 className="mt-3 text-lg font-bold text-slate-800">
                        Asset Record Not Found
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        {error || "No tracking information found."}
                    </p>
                </div>
            </div>
        );
    }

    const asset = data.asset;
    const assignments = data.current_assignments || [];

    // Only assignment and return events are displayed.
    const history = (data.history || []).filter(
        event =>
            event.event_type === "assigned" ||
            event.event_type === "returned"
    );

    const currentLocation = assignments.length
        ? assignments
            .map(item =>
                item.assigned_to_name ||
                item.assigned_to?.name ||
                item.vehicle?.name ||
                "Assigned target"
            )
            .join(", ")
        : "Available / Not Assigned";

    return (
        <main className="min-h-screen bg-slate-100 px-3 py-6 sm:px-6">
            <style>{`
                @page {
                    size: A4;
                    margin: 12mm;
                }

                @media print {
                    html, body {
                        background: #fff !important;
                        color: #000 !important;
                        font-size: 10pt !important;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }

                    .no-print {
                        display: none !important;
                    }

                    .report-container {
                        width: 100% !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: 0 !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;
                    }

                    .report-section {
                        margin-top: 16px !important;
                        break-inside: auto;
                    }

                    .report-table {
                        width: 100% !important;
                        border-collapse: collapse !important;
                    }

                    .report-table tr {
                        break-inside: avoid;
                    }

                    .report-table th,
                    .report-table td {
                        color: #000 !important;
                        background: #fff !important;
                        border: 1px solid #777 !important;
                        padding: 6px 8px !important;
                    }

                    .report-heading {
                        background: #fff !important;
                        color: #000 !important;
                        border-bottom: 2px solid #000 !important;
                    }

                    .report-subheading th {
                        background: #eee !important;
                        color: #000 !important;
                    }

                    .report-status {
                        color: #000 !important;
                        background: #fff !important;
                        border: 1px solid #555 !important;
                    }

                    .report-footer {
                        border-top: 1px solid #777 !important;
                        color: #000 !important;
                    }
                }
            `}</style>

            <div className="report-container mx-auto max-w-5xl rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

                {/* Report Header */}
                <header className="report-heading flex flex-col justify-between gap-4 border-b-2 border-slate-800 pb-5 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-bold uppercase tracking-wide text-slate-900">
                            MADINA MARITIME
                        </h1>

                        <p className="mt-4 text-xs font-bold text-slate-500">
                            ASSET TRACKING REPORT
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            Asset Information, Purchase Details & Assignment History
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="no-print inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        <Printer size={16} />
                        Print Report
                    </button>
                </header>

                {/* 01 Asset Information */}
                <section className="report-section mt-6">
                    <SectionTitle number="01" title="Asset Information" />

                    <table className="report-table mt-2 w-full border-collapse text-sm">
                        <tbody>
                            <InfoRow label="Asset Name" value={asset.name} />
                            <InfoRow label="Asset Code" value={asset.code} />
                            <InfoRow label="Asset Slug" value={asset.slug} />
                            <InfoRow label="Category" value={asset.category?.name} />
                            <InfoRow label="Sub Category" value={asset.sub_category?.name} />
                            <InfoRow label="Asset Group" value={asset.group?.name} />
                            <InfoRow label="Brand" value={asset.brand} />
                            <InfoRow label="Model" value={asset.model} />

                            {asset.description && (
                                <InfoRow
                                    label="Description"
                                    value={asset.description}
                                />
                            )}
                        </tbody>
                    </table>
                </section>

                {/* 02 Purchase Information */}
                <section className="report-section mt-6">
                    <SectionTitle number="02" title="Purchase Information" />

                    <table className="report-table mt-2 w-full border-collapse text-sm">
                        <tbody>
                            <InfoRow
                                label="Purchase Date"
                                value={formatDate(asset.purchase_date)}
                            />
                            <InfoRow
                                label="Supplier Name"
                                value={asset.supplier_name}
                            />
                            <InfoRow
                                label="Invoice Number"
                                value={asset.invoice_number}
                            />
                            <InfoRow
                                label="Purchase Price"
                                value={asset.purchase_price}
                            />
                            <InfoRow
                                label="Warranty Expiry Date"
                                value={formatDate(asset.warranty_expiry_date)}
                            />
                        </tbody>
                    </table>
                </section>

                {/* 03 Current Location and Status */}
                <section className="report-section mt-6">
                    <SectionTitle number="03" title="Current Location & Status" />

                    <table className="report-table mt-2 w-full border-collapse text-sm">
                        <tbody>
                            <InfoRow
                                label="Current Location / Assigned To"
                                value={currentLocation}
                            />

                            <InfoRow
                                label="Current Status"
                                value={asset.status}
                                status
                            />

                            <InfoRow
                                label="Current Assignment Count"
                                value={assignments.length}
                            />
                        </tbody>
                    </table>

                    {assignments.length > 0 && (
                        <table className="report-table mt-3 w-full border-collapse text-sm">
                            <thead>
                                <tr className="report-subheading bg-slate-100">
                                    <th className="border border-slate-300 px-3 py-2 text-left">
                                        Assigned To
                                    </th>
                                    <th className="border border-slate-300 px-3 py-2 text-left">
                                        Assignment Type
                                    </th>
                                    <th className="border border-slate-300 px-3 py-2 text-left">
                                        Assigned Date
                                    </th>
                                    <th className="border border-slate-300 px-3 py-2 text-left">
                                        Expected Return
                                    </th>
                                    <th className="border border-slate-300 px-3 py-2 text-left">
                                        Component Position
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {assignments.map(item => (
                                    <tr key={item.id}>
                                        <td className="border border-slate-300 px-3 py-2">
                                            {show(
                                                item.assigned_to_name ||
                                                item.assigned_to?.name ||
                                                item.vehicle?.name
                                            )}
                                        </td>

                                        <td className="border border-slate-300 px-3 py-2">
                                            {formatAssignmentType(
                                                item.assignment_type ||
                                                item.assigned_to_type ||
                                                item.assigned_to?.type
                                            )}
                                        </td>

                                        <td className="border border-slate-300 px-3 py-2">
                                            {formatDate(item.assigned_date)}
                                        </td>

                                        <td className="border border-slate-300 px-3 py-2">
                                            {formatDate(item.expected_return_date)}
                                        </td>

                                        <td className="border border-slate-300 px-3 py-2">
                                            {getComponentPosition(
                                                item.component_position,
                                                item.componentPosition,
                                                item.position
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {assignments.length === 0 && (
                        <p className="mt-3 border border-slate-300 px-3 py-3 text-sm text-slate-500">
                            This asset currently has no active assignment.
                        </p>
                    )}
                </section>

                {/* 04 Assignment History */}
                <section className="report-section mt-6">
                    <SectionTitle number="04" title="Assignment History" />

                    <p className="mt-1 text-xs text-slate-500">
                        Chronological record of asset assignments and returns.
                    </p>

                    <div className="mt-3 overflow-x-auto">
                        <table className="report-table w-full border-collapse text-xs">
                            <thead>
                                <tr className="report-subheading bg-slate-100">
                                    <th className="whitespace-nowrap border border-slate-300 px-2 py-2 text-left">
                                        SL
                                    </th>
                                    <th className="whitespace-nowrap border border-slate-300 px-2 py-2 text-left">
                                        Date
                                    </th>
                                    <th className="border border-slate-300 px-2 py-2 text-left">
                                        Activity
                                    </th>
                                    <th className="border border-slate-300 px-2 py-2 text-left">
                                        Assigned To / Location
                                    </th>
                                    <th className="border border-slate-300 px-2 py-2 text-left">
                                        Component Position
                                    </th>
                                    <th className="border border-slate-300 px-2 py-2 text-left">
                                        Details
                                    </th>
                                    <th className="border border-slate-300 px-2 py-2 text-left">
                                        Reference
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {history.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="border border-slate-300 px-3 py-5 text-center text-slate-500"
                                        >
                                            No assignment history available.
                                        </td>
                                    </tr>
                                ) : (
                                    history.map((event, index) => (
                                        <HistoryRow
                                            key={event.id}
                                            index={index}
                                            event={event}
                                        />
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Footer */}
                <footer className="report-footer mt-8 flex flex-col justify-between gap-2 border-t border-slate-300 pt-3 text-xs text-slate-500 sm:flex-row">
                    <span className="font-semibold">MADINA MARITIME</span>
                    <span>Generated from Asset Management System</span>
                </footer>

                <div className="no-print mt-5 text-center text-xs text-slate-400">
                    Public Asset Tracking Report
                </div>
            </div>
        </main>
    );
}

function SectionTitle({
    number,
    title,
}: {
    number: string;
    title: string;
}) {
    return (
        <div className="flex items-center gap-3 border-b border-slate-300 pb-2">
            <span className="flex h-7 w-7 items-center justify-center rounded bg-slate-800 text-xs font-bold text-white">
                {number}
            </span>

            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-800">
                {title}
            </h3>
        </div>
    );
}

function InfoRow({
    label,
    value,
    status = false,
}: {
    label: string;
    value?: string | number | null;
    status?: boolean;
}) {
    return (
        <tr>
            <th className="w-[38%] border border-slate-300 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-600 sm:w-[30%]">
                {label}
            </th>

            <td className="border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800">
                {status ? (
                    <span
                        className={`report-status inline-flex rounded px-2 py-1 text-xs font-bold ${statusClass(String(value || ""))}`}
                    >
                        {show(value)}
                    </span>
                ) : (
                    show(value)
                )}
            </td>
        </tr>
    );
}

function HistoryRow({
    index,
    event,
}: {
    index: number;
    event: AssetHistoryEvent;
}) {
    const assignedTo = event.assigned_to?.name || "—";
    const assignedType = event.assigned_to?.type || "";

    const isAssigned = event.event_type === "assigned";
    const isReturned = event.event_type === "returned";

    const activity = isAssigned
        ? "Assigned To"
        : isReturned
            ? "Returned From"
            : event.event_title;

    const eventData = event as unknown as Record<string, unknown>;
    const eventDetails = (
        eventData.details && typeof eventData.details === "object"
            ? eventData.details
            : {}
    ) as Record<string, unknown>;
    const fieldValues = (
        eventData.field_values && typeof eventData.field_values === "object"
            ? eventData.field_values
            : {}
    ) as Record<string, unknown>;

    const componentPosition = getComponentPosition(
        eventData.component_position,
        eventData.componentPosition,
        eventDetails.component_position,
        eventDetails.componentPosition,
        fieldValues.component_position,
        fieldValues.componentPosition,
        fieldValues.position
    );

    const details = [
        event.description,
        event.details?.return_condition
            ? `Return Condition: ${event.details.return_condition}`
            : null,
        Object.keys(fieldValues).length
            ? Object.entries(fieldValues)
                .filter(([key]) => ![
                    "component_position",
                    "componentPosition",
                    "position",
                ].includes(key))
                .map(([key, value]) =>
                    `${key.replace(/_/g, " ")}: ${
                        value !== null && typeof value === "object"
                            ? formatComponentPosition(value)
                            : String(value)
                    }`
                )
                .join(" | ")
            : null,
    ]
        .filter(Boolean)
        .join(" | ");

    return (
        <tr>
            <td className="border border-slate-300 px-2 py-2 text-center">
                {index + 1}
            </td>

            <td className="whitespace-nowrap border border-slate-300 px-2 py-2">
                {formatDate(event.event_date)}
            </td>

            <td className="border border-slate-300 px-2 py-2 font-semibold">
                {activity}
            </td>

            <td className="border border-slate-300 px-2 py-2">
                {assignedTo}

                {assignedType && (
                    <span className="block text-[10px] text-slate-500">
                        {formatAssignmentType(assignedType)}
                    </span>
                )}
            </td>

            <td className="border border-slate-300 px-2 py-2">
                {componentPosition}
            </td>

            <td className="border border-slate-300 px-2 py-2">
                {details || "—"}
            </td>

            <td className="border border-slate-300 px-2 py-2">
                {event.details?.assignment_code || "—"}
            </td>
        </tr>
    );
}
