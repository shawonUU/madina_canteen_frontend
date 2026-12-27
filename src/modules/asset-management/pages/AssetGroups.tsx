import { useEffect, useState } from "react";
import { Edit, Layers, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import { extractArray, getErrorMessage, inputClass, labelClass } from "../helpers";
import type { AssetCategory, AssetSubCategory, AssetGroup } from "../types";

const blank = {
    asset_category_id: "",
    asset_sub_category_id: "",
    name: "",
    description: "",
    is_active: true,
};

export default function AssetGroupsPage() {
    const [rows, setRows] = useState<AssetGroup[]>([]);
    const [categories, setCategories] = useState<AssetCategory[]>([]);
    const [subCategories, setSubCategories] = useState<AssetSubCategory[]>([]);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [subCategoryFilter, setSubCategoryFilter] = useState("");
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

    const loadSubCategories = async (categoryId?: string) => {
        try {
            const r = await api.get("/asset-management/asset-sub-categories", {
                params: {
                    per_page: 200,
                    is_active: 1,
                    ...(categoryId ? { asset_category_id: categoryId } : {}),
                },
            });
            setSubCategories(extractArray<AssetSubCategory>(r.data));
        } catch (e) {
            console.error(e);
            setSubCategories([]);
        }
    };

    const load = async () => {
        setLoading(true);

        try {
            const r = await api.get("/asset-management/asset-groups", {
                params: {
                    per_page: 200,
                    ...(search ? { search } : {}),
                    ...(subCategoryFilter ? { asset_sub_category_id: subCategoryFilter } : {}),
                },
            });

            setRows(extractArray<AssetGroup>(r.data));
        } catch (e) {
            console.error(e);
            setRows([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCategories();
        loadSubCategories();
    }, []);

    useEffect(() => {
        const t = window.setTimeout(load, 200);
        return () => window.clearTimeout(t);
    }, [search, subCategoryFilter]);

    const handleCategoryChange = async (categoryId: string) => {
        setForm({
            ...form,
            asset_category_id: categoryId,
            asset_sub_category_id: "",
        });

        await loadSubCategories(categoryId);
    };

    const handleFilterCategoryChange = async (categoryId: string) => {
        setCategoryFilter(categoryId);
        setSubCategoryFilter("");

        await loadSubCategories(categoryId);
    };

    const edit = async (row: AssetGroup) => {
        const categoryId = String(row.subCategory?.asset_category_id || "");

        setEditId(row.id);
        setForm({
            asset_category_id: categoryId,
            asset_sub_category_id: String(row.asset_sub_category_id),
            name: row.name,
            description: row.description || "",
            is_active: row.is_active,
        });

        await loadSubCategories(categoryId);
        setOpen(true);
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const payload = {
                asset_sub_category_id: Number(form.asset_sub_category_id),
                name: form.name,
                description: form.description,
                is_active: form.is_active,
            };

            if (editId) {
                await api.put(`/asset-management/asset-groups/${editId}`, payload);
            } else {
                await api.post("/asset-management/asset-groups", payload);
            }

            setOpen(false);
            setEditId(null);
            setForm({ ...blank });
            await load();
        } catch (e) {
            alert(getErrorMessage(e, "Unable to save asset group."));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (row: AssetGroup) => {
        if (!window.confirm(`Delete asset group ${row.name}?`)) return;

        try {
            await api.delete(`/asset-management/asset-groups/${row.id}`);
            await load();
        } catch (e) {
            alert(getErrorMessage(e, "Unable to delete asset group."));
        }
    };

    return (
        <AssetPageLayout
            title="Asset Groups"
            subtitle="Group similar assets under their respective sub categories"
            icon={Layers}
            action={
                <button
                    onClick={() => {
                        setEditId(null);
                        setForm({ ...blank });
                        loadSubCategories();
                        setOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white"
                >
                    <Plus size={17} /> Add Asset Group
                </button>
            }
        >
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
                    <div>
                        <h2 className="font-black">Asset Group Register</h2>
                        <p className="text-xs text-slate-500">{rows.length} groups</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <select
                            className={inputClass}
                            value={categoryFilter}
                            onChange={e => handleFilterCategoryChange(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            {categories.map(category => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>

                        <select
                            className={inputClass}
                            value={subCategoryFilter}
                            onChange={e => setSubCategoryFilter(e.target.value)}
                        >
                            <option value="">All Sub Categories</option>
                            {subCategories.map(subCategory => (
                                <option key={subCategory.id} value={subCategory.id}>
                                    {subCategory.name}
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
                                placeholder="Search group"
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
                                    {["Group", "Code", "Category", "Sub Category", "Assets", "Status", "Actions"].map(x => (
                                        <th key={x} className="px-4 py-3">{x}</th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {rows.map(row => (
                                    <tr key={row.id}>
                                        <td className="px-4 py-3 font-bold">{row.name}</td>
                                        <td className="px-4 py-3">{row.code}</td>
                                        <td className="px-4 py-3">
                                            {row.subCategory?.category?.name || "-"}
                                        </td>
                                        <td className="px-4 py-3">
                                            {row.subCategory?.name || "-"}
                                        </td>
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
                                        <td colSpan={7} className="p-8 text-center text-slate-500">
                                            No asset groups found.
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
                    title={editId ? "Update Asset Group" : "Create Asset Group"}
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
                                form="asset-group-form"
                                disabled={saving}
                                className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white"
                            >
                                {saving ? "Saving..." : "Save Group"}
                            </button>
                        </>
                    }
                >
                    <form
                        id="asset-group-form"
                        onSubmit={submit}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div>
                            <label className={labelClass}>Asset Category *</label>
                            <select
                                required
                                className={inputClass}
                                value={form.asset_category_id}
                                onChange={e => handleCategoryChange(e.target.value)}
                            >
                                <option value="">Select Category</option>
                                {categories.map(category => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>Asset Sub Category *</label>
                            <select
                                required
                                className={inputClass}
                                value={form.asset_sub_category_id}
                                onChange={e => setForm({ ...form, asset_sub_category_id: e.target.value })}
                            >
                                <option value="">Select Sub Category</option>
                                {subCategories.map(subCategory => (
                                    <option key={subCategory.id} value={subCategory.id}>
                                        {subCategory.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label className={labelClass}>Group Name *</label>
                            <input
                                required
                                className={inputClass}
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                placeholder="Enter asset group name"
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