import { useEffect, useState } from "react";
import { Edit, Layers, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import { extractArray, getErrorMessage, inputClass, labelClass } from "../helpers";
import type { AssetCategory, AssetSubCategory } from "../types";

const blank = {
    asset_category_id: "",
    name: "",
    description: "",
    is_active: true,
};

export default function AssetSubCategoriesPage() {
    const [rows, setRows] = useState<AssetSubCategory[]>([]);
    const [categories, setCategories] = useState<AssetCategory[]>([]);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [open, setOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [form, setForm] = useState({ ...blank });
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(false);

    const loadCategories = async () => {
        try {
            const r = await api.get("/asset-management/asset-categories", {
                params: { per_page: 200, is_active: 1 },
            });
            setCategories(extractArray<AssetCategory>(r.data));
        } catch (e) {
            console.error(e);
            setCategories([]);
        }
    };

    const load = async () => {
        setLoading(true);

        try {
            const r = await api.get("/asset-management/asset-sub-categories", {
                params: {
                    per_page: 200,
                    ...(search ? { search } : {}),
                    ...(categoryFilter ? { asset_category_id: categoryFilter } : {}),
                },
            });

            setRows(extractArray<AssetSubCategory>(r.data));
        } catch (e) {
            console.error(e);
            setRows([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        const t = window.setTimeout(load, 200);
        return () => window.clearTimeout(t);
    }, [search, categoryFilter]);

    const edit = (row: AssetSubCategory) => {
        setEditId(row.id);
        setForm({
            asset_category_id: String(row.asset_category_id),
            name: row.name,
            description: row.description || "",
            is_active: row.is_active,
        });
        setOpen(true);
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const payload = {
                ...form,
                asset_category_id: Number(form.asset_category_id),
            };

            if (editId) {
                await api.put(`/asset-management/asset-sub-categories/${editId}`, payload);
            } else {
                await api.post("/asset-management/asset-sub-categories", payload);
            }

            setOpen(false);
            setEditId(null);
            setForm({ ...blank });
            await load();
        } catch (e) {
            alert(getErrorMessage(e, "Unable to save sub category."));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (row: AssetSubCategory) => {
        if (!window.confirm(`Delete sub category ${row.name}?`)) return;

        try {
            await api.delete(`/asset-management/asset-sub-categories/${row.id}`);
            await load();
        } catch (e) {
            alert(getErrorMessage(e, "Unable to delete sub category."));
        }
    };

    return (
        <AssetPageLayout
            title="Asset Sub Categories"
            subtitle="Organize asset sub categories under their respective categories"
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
                    <Plus size={17} /> Add Sub Category
                </button>
            }
        >
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
                    <div>
                        <h2 className="font-black">Sub Category Register</h2>
                        <p className="text-xs text-slate-500">{rows.length} sub categories</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <select
                            className={inputClass}
                            value={categoryFilter}
                            onChange={e => setCategoryFilter(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            {categories.map(category => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>

                        <div className="relative">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                className={`${inputClass} pl-9`}
                                placeholder="Search sub category"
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
                                    {["Sub Category", "Code", "Category", "Groups", "Status", "Actions"].map(x => (
                                        <th key={x} className="px-4 py-3">{x}</th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {rows.map(row => (
                                    <tr key={row.id}>
                                        <td className="px-4 py-3 font-bold">{row.name}</td>
                                        <td className="px-4 py-3">{row.code}</td>
                                        <td className="px-4 py-3">{row.category?.name || "-"}</td>
                                        <td className="px-4 py-3">{ 0}</td>
                                        <td className="px-4 py-3">
                                            {row.is_active ? "Active" : "Inactive"}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => edit(row)}
                                                    className="rounded-lg bg-blue-50 p-2 text-blue-600"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => remove(row)}
                                                    className="rounded-lg bg-rose-50 p-2 text-rose-600"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {!rows.length && (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-slate-500">
                                            No sub categories found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {open && (
                <AssetModal
                    title={editId ? "Update Sub Category" : "Create Sub Category"}
                    icon={Layers}
                    onClose={() => !saving && setOpen(false)}
                    footer={
                        <>
                            <button
                                onClick={() => setOpen(false)}
                                disabled={saving}
                                className="rounded-xl border px-4 py-2"
                            >
                                Cancel
                            </button>
                            <button
                                form="sub-category-form"
                                disabled={saving}
                                className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white"
                            >
                                {saving ? "Saving..." : "Save Sub Category"}
                            </button>
                        </>
                    }
                >
                    <form
                        id="sub-category-form"
                        onSubmit={submit}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Asset Category *</label>
                            <select
                                required
                                className={inputClass}
                                value={form.asset_category_id}
                                onChange={e => setForm({ ...form, asset_category_id: e.target.value })}
                            >
                                <option value="">Select Category</option>
                                {categories.map(category => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label className={labelClass}>Sub Category Name *</label>
                            <input
                                required
                                className={inputClass}
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                placeholder="Enter sub category name"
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