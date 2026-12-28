
import { useEffect, useState } from "react";
import { Edit, Layers, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import {
    extractArray,
    getErrorMessage,
    inputClass,
    labelClass,
} from "../helpers";
import type { Asset } from "../types";

interface ComponentPosition {
    id: number;
    code: string;
    name: string;
    category_id: number | null;
    sub_category_id: number | null;
    group_id: number | null;
    asset_id: number | null;
    category?: { id: number; name: string } | null;
    sub_category?: { id: number; name: string } | null;
    group?: { id: number; name: string } | null;
    asset?: Asset | null;
}

const blank = {
    name: "",
    asset_id: "",
};

export default function ComponentPositionPage() {
    const [positions, setPositions] = useState<ComponentPosition[]>([]);
    const [assets, setAssets] = useState<Asset[]>([]);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [assetFilter, setAssetFilter] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [form, setForm] = useState({ ...blank });

    const selectedAsset = assets.find(
        asset => String(asset.id) === form.asset_id
    );

    const loadAssets = async () => {
        try {
            const response = await api.get("/asset-management/assets", {
                params: {
                    per_page: 500,
                },
            });

            setAssets(extractArray<Asset>(response.data));
        } catch (error) {
            console.error(error);
            setAssets([]);
        }
    };

    const load = async () => {
        setLoading(true);

        try {
            const response = await api.get(
                "/asset-management/component-positions",
                {
                    params: {
                        per_page: 100,
                        ...(search ? { search } : {}),
                        ...(assetFilter ? { asset_id: assetFilter } : {}),
                    },
                }
            );

            setPositions(
                extractArray<ComponentPosition>(response.data)
            );
        } catch (error) {
            console.error(error);
            setPositions([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAssets();
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(load, 250);
        return () => window.clearTimeout(timer);
    }, [search, assetFilter]);

    const openCreate = () => {
        setEditId(null);
        setForm({ ...blank });
        setModalOpen(true);
    };

    const openEdit = (position: ComponentPosition) => {
        setEditId(position.id);

        setForm({
            name: position.name || "",
            asset_id: position.asset_id
                ? String(position.asset_id)
                : "",
        });

        setModalOpen(true);
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();

        setSaving(true);

        const payload = {
            name: form.name.trim(),
            asset_id: form.asset_id
                ? Number(form.asset_id)
                : null,
        };

        try {
            if (editId) {
                await api.put(
                    `/asset-management/component-positions/${editId}`,
                    payload
                );
            } else {
                await api.post(
                    "/asset-management/component-positions",
                    payload
                );
            }

            setModalOpen(false);
            setEditId(null);
            setForm({ ...blank });

            await load();
        } catch (error) {
            alert(
                getErrorMessage(
                    error,
                    "Unable to save component position."
                )
            );
        } finally {
            setSaving(false);
        }
    };

    const remove = async (position: ComponentPosition) => {
        if (!window.confirm(`Delete ${position.name}?`)) return;

        try {
            await api.delete(
                `/asset-management/component-positions/${position.id}`
            );

            await load();
        } catch (error) {
            alert(
                getErrorMessage(
                    error,
                    "Unable to delete component position."
                )
            );
        }
    };

    return (
        <AssetPageLayout
            title="Asset Components"
            subtitle="Manage component positions for individual assets"
            icon={Layers}
            action={
                <button
                    onClick={openCreate}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white sm:w-auto"
                >
                    <Plus size={18} />
                    Add Component
                </button>
            }
        >
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-black text-slate-800">
                            Asset Components
                        </h2>
                        <p className="text-xs text-slate-500">
                            {positions.length} record(s)
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative sm:w-64">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                className={`${inputClass} pl-9`}
                                placeholder="Search components..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            className={inputClass}
                            value={assetFilter}
                            onChange={e => setAssetFilter(e.target.value)}
                        >
                            <option value="">All Assets</option>
                            {assets.map(asset => (
                                <option
                                    key={asset.id}
                                    value={asset.id}
                                >
                                    {asset.name} ({asset.code})
                                </option>
                            ))}
                        </select>

                        <button
                            onClick={load}
                            className="rounded-xl border px-3 py-2 text-sm"
                            title="Refresh"
                        >
                            <RefreshCw size={16} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-slate-500">
                        Loading components...
                    </div>
                ) : positions.length === 0 ? (
                    <div className="p-12 text-center text-slate-500">
                        No components found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    {[
                                        "Component Code",
                                        "Component Position",
                                        "Asset",
                                        "Category",
                                        "Sub Category",
                                        "Group",
                                        "Actions",
                                    ].map(value => (
                                        <th
                                            className="px-4 py-3"
                                            key={value}
                                        >
                                            {value}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {positions.map(position => (
                                    <tr
                                        key={position.id}
                                        className="hover:bg-slate-50"
                                    >
                                        <td className="px-4 py-3">
                                            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">
                                                {position.code}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="font-bold text-slate-800">
                                                {position.name}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-slate-700">
                                                {position.asset?.name || "—"}
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                {position.asset?.code || ""}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            {position.category?.name || "—"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {position.sub_category?.name || "—"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {position.group?.name || "—"}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openEdit(position)}
                                                    title="Edit"
                                                    className="rounded-lg bg-blue-50 p-2 text-blue-600"
                                                >
                                                    <Edit size={16} />
                                                </button>

                                                <button
                                                    onClick={() => remove(position)}
                                                    title="Delete"
                                                    className="rounded-lg bg-rose-50 p-2 text-rose-600"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {modalOpen && (
                <AssetModal
                    title={
                        editId
                            ? "Update Asset Component"
                            : "Create Asset Component"
                    }
                    subtitle="Select an asset and define its component position."
                    icon={Layers}
                    onClose={() => !saving && setModalOpen(false)}
                    maxWidth="max-w-2xl"
                    footer={
                        <>
                            <button
                                onClick={() => setModalOpen(false)}
                                disabled={saving}
                                className="rounded-xl border px-4 py-2.5 text-sm"
                            >
                                Cancel
                            </button>

                            <button
                                form="component-position-form"
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
                            >
                                {saving
                                    ? "Saving..."
                                    : editId
                                        ? "Update Component"
                                        : "Save Component"}
                            </button>
                        </>
                    }
                >
                    <form
                        id="component-position-form"
                        onSubmit={submit}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="sm:col-span-2">
                            <label className={labelClass}>
                                Select Asset *
                            </label>

                            <select
                                required
                                className={inputClass}
                                value={form.asset_id}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        asset_id: e.target.value,
                                    })
                                }
                            >
                                <option value="">Select Asset</option>

                                {assets.map(asset => (
                                    <option
                                        key={asset.id}
                                        value={asset.id}
                                    >
                                        {asset.name} ({asset.code})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {selectedAsset && (
                            <div className="sm:col-span-2 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                                <h3 className="mb-3 text-sm font-bold text-slate-800">
                                    Selected Asset Information
                                </h3>

                                <div className="grid gap-3 text-sm sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Asset Name
                                        </p>
                                        <p className="font-semibold text-slate-800">
                                            {selectedAsset.name}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Asset Code
                                        </p>
                                        <p className="font-semibold text-slate-800">
                                            {selectedAsset.code}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Category
                                        </p>
                                        <p className="font-semibold text-slate-800">
                                            {selectedAsset.category?.name || "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Sub Category
                                        </p>
                                        <p className="font-semibold text-slate-800">
                                            {selectedAsset.sub_category?.name || "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Group
                                        </p>
                                        <p className="font-semibold text-slate-800">
                                            {selectedAsset.group?.name || "—"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="sm:col-span-2">
                            <label className={labelClass}>
                                Component Position Name *
                            </label>

                            <input
                                required
                                className={inputClass}
                                placeholder="e.g. Front Left"
                                value={form.name}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        name: e.target.value,
                                    })
                                }
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                Example: Front Left, Front Right, Rear Axle 1 - Left Outer.
                            </p>
                        </div>
                    </form>
                </AssetModal>
            )}
        </AssetPageLayout>
    );
}
