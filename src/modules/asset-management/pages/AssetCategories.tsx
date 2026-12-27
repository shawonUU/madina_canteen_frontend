
import { useEffect, useState } from "react";
import { Edit, Layers, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import { extractArray, getErrorMessage, inputClass, labelClass } from "../helpers";
import type { AssetCategory } from "../types";

const blank = { name: "", description: "", is_active: true };

export default function AssetCategoriesPage() {
    const [rows, setRows] = useState<AssetCategory[]>([]);
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [form, setForm] = useState({ ...blank });
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(false);

    const load = async () => {
        setLoading(true);
        try {
            const r = await api.get("/asset-management/asset-categories", {
                params: { per_page: 200, ...(search ? { search } : {}) }
            });
            setRows(extractArray<AssetCategory>(r.data));
        } catch (e) {
            console.error(e);
            setRows([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const t = window.setTimeout(load, 200);
        return () => window.clearTimeout(t);
    }, [search]);

    const edit = (row: AssetCategory) => {
        setEditId(row.id);
        setForm({
            name: row.name,
            description: row.description || "",
            is_active: row.is_active
        });
        setOpen(true);
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            if (editId) {
                await api.put(`/asset-management/asset-categories/${editId}`, form);
            } else {
                await api.post("/asset-management/asset-categories", form);
            }

            setOpen(false);
            setEditId(null);
            setForm({ ...blank });
            await load();
        } catch (e) {
            alert(getErrorMessage(e, "Unable to save category."));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (row: AssetCategory) => {
        if (!window.confirm(`Delete category ${row.name}?`)) return;

        try {
            await api.delete(`/asset-management/asset-categories/${row.id}`);
            await load();
        } catch (e) {
            alert(getErrorMessage(e, "Unable to delete category."));
        }
    };

    return (
        <AssetPageLayout
            title="Asset Categories"
            subtitle="Organize assets by category such as IT, vehicle, machinery and tools"
            icon={Layers}
            action={
                <button
                    onClick={() => {
                        setEditId(null);
                        setForm({ ...blank });
                        setOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white"
                >
                    <Plus size={17} /> Add Category
                </button>
            }
        >
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b p-4">
                    <div>
                        <h2 className="font-black">Category Register</h2>
                        <p className="text-xs text-slate-500">{rows.length} categories</p>
                    </div>

                    <div className="flex gap-2">
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                className={`${inputClass} pl-9`}
                                placeholder="Search category"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                        <button onClick={load} className="rounded-xl border px-3">
                            <RefreshCw size={16} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="p-10 text-center">Loading...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    {["Category", "Code", "Assets", "Status", "Actions"].map(x => (
                                        <th key={x} className="px-4 py-3">{x}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {rows.map(r => (
                                    <tr key={r.id}>
                                        <td className="px-4 py-3 font-bold">{r.name}</td>
                                        <td className="px-4 py-3">{r.code}</td>
                                        <td className="px-4 py-3">{ 0}</td>
                                        <td className="px-4 py-3">{r.is_active ? "Active" : "Inactive"}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => edit(r)}
                                                    className="rounded-lg bg-blue-50 p-2 text-blue-600"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => remove(r)}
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

            {open && (
                <AssetModal
                    title={editId ? "Update Category" : "Create Category"}
                    icon={Layers}
                    onClose={() => !saving && setOpen(false)}
                    footer={
                        <>
                            <button
                                onClick={() => setOpen(false)}
                                className="rounded-xl border px-4 py-2"
                            >
                                Cancel
                            </button>
                            <button
                                form="category-form"
                                disabled={saving}
                                className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white"
                            >
                                {saving ? "Saving..." : "Save Category"}
                            </button>
                        </>
                    }
                >
                    <form
                        id="category-form"
                        onSubmit={submit}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Category Name *</label>
                            <input
                                required
                                className={inputClass}
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className={labelClass}>Description</label>
                            <textarea
                                rows={3}
                                className={inputClass}
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                            />
                        </div>

                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={form.is_active}
                                onChange={e => setForm({ ...form, is_active: e.target.checked })}
                            />
                            Active
                        </label>
                    </form>
                </AssetModal>
            )}
        </AssetPageLayout>
    );
}
