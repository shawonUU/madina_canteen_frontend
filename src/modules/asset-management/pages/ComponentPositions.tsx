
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
import type {
    Asset,
    AssetCategory,
    AssetSubCategory,
    AssetGroup,
} from "../types";

interface ComponentPosition {
    id: number;
    code: string;
    name: string;
    category_id: number | null;
    sub_category_id: number | null;
    group_id: number | null;
    asset_id: number | null;
    category?: AssetCategory | null;
    sub_category?: AssetSubCategory | null;
    subCategory?: AssetSubCategory | null;
    group?: AssetGroup | null;
    asset?: Asset | null;
}

const blank = {
    name: "",
    category_id: "",
    sub_category_id: "",
    group_id: "",
    asset_id: "",
};

export default function ComponentPositionPage() {
    const [positions, setPositions] = useState<ComponentPosition[]>([]);
    const [categories, setCategories] = useState<AssetCategory[]>([]);
    const [subCategories, setSubCategories] = useState<AssetSubCategory[]>([]);
    const [groups, setGroups] = useState<AssetGroup[]>([]);
    const [assets, setAssets] = useState<Asset[]>([]);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [form, setForm] = useState({ ...blank });

    const loadCategories = async () => {
        try {
            const response = await api.get(
                "/asset-management/asset-categories",
                {
                    params: { per_page: 200, is_active: 1 },
                }
            );

            setCategories(extractArray<AssetCategory>(response.data));
        } catch (error) {
            console.error(error);
            setCategories([]);
        }
    };

    const loadAssets = async () => {
        try {
            const response = await api.get("/asset-management/assets", {
                params: { per_page: 500 },
            });

            setAssets(extractArray<Asset>(response.data));
        } catch (error) {
            console.error(error);
            setAssets([]);
        }
    };

    const loadSubCategories = async (categoryId: string) => {
        if (!categoryId) {
            setSubCategories([]);
            return [];
        }

        try {
            const response = await api.get(
                "/asset-management/asset-sub-categories",
                {
                    params: {
                        per_page: 200,
                        asset_category_id: categoryId,
                        is_active: 1,
                    },
                }
            );

            const data = extractArray<AssetSubCategory>(response.data);
            setSubCategories(data);
            return data;
        } catch (error) {
            console.error(error);
            setSubCategories([]);
            return [];
        }
    };

    const loadGroups = async (subCategoryId: string) => {
        if (!subCategoryId) {
            setGroups([]);
            return [];
        }

        try {
            const response = await api.get(
                "/asset-management/asset-groups",
                {
                    params: {
                        per_page: 200,
                        asset_sub_category_id: subCategoryId,
                        is_active: 1,
                    },
                }
            );

            const data = extractArray<AssetGroup>(response.data);
            setGroups(data);
            return data;
        } catch (error) {
            console.error(error);
            setGroups([]);
            return [];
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
        loadCategories();
        loadAssets();
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(load, 250);
        return () => window.clearTimeout(timer);
    }, [search]);

    const openCreate = () => {
        setEditId(null);
        setForm({ ...blank });
        setSubCategories([]);
        setGroups([]);
        setModalOpen(true);
    };

    const openEdit = async (position: ComponentPosition) => {
        setEditId(position.id);

        const categoryId = position.category_id
            ? String(position.category_id)
            : "";

        const subCategoryId = position.sub_category_id
            ? String(position.sub_category_id)
            : "";

        setForm({
            name: position.name || "",
            category_id: categoryId,
            sub_category_id: subCategoryId,
            group_id: position.group_id
                ? String(position.group_id)
                : "",
            asset_id: position.asset_id
                ? String(position.asset_id)
                : "",
        });

        setSubCategories([]);
        setGroups([]);

        if (categoryId) {
            await loadSubCategories(categoryId);
        }

        if (subCategoryId) {
            await loadGroups(subCategoryId);
        }

        setModalOpen(true);
    };

    const handleCategoryChange = async (categoryId: string) => {
        setForm({
            ...form,
            category_id: categoryId,
            sub_category_id: "",
            group_id: "",
        });

        setGroups([]);
        await loadSubCategories(categoryId);
    };

    const handleSubCategoryChange = async (subCategoryId: string) => {
        setForm({
            ...form,
            sub_category_id: subCategoryId,
            group_id: "",
        });

        await loadGroups(subCategoryId);
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setSaving(true);

        const payload = {
            name: form.name.trim(),
            category_id: form.category_id
                ? Number(form.category_id)
                : null,
            sub_category_id: form.sub_category_id
                ? Number(form.sub_category_id)
                : null,
            group_id: form.group_id
                ? Number(form.group_id)
                : null,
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
            title="Component Positions"
            subtitle="Manage component positions for asset categories, groups and individual assets"
            icon={Layers}
            action={
                <button
                    onClick={openCreate}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white sm:w-auto"
                >
                    <Plus size={18} /> Add Component Position
                </button>
            }
        >
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-black text-slate-800">
                            Component Positions
                        </h2>
                        <p className="text-xs text-slate-500">
                            {positions.length} record(s)
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative sm:w-72">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                className={`${inputClass} pl-9`}
                                placeholder="Search component positions..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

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
                        Loading component positions...
                    </div>
                ) : positions.length === 0 ? (
                    <div className="p-12 text-center text-slate-500">
                        No component positions found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    {[
                                        "Code",
                                        "Component Position",
                                        "Category",
                                        "Sub Category",
                                        "Group",
                                        "Asset",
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
                                            {position.category?.name || "—"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {position.sub_category?.name ||
                                                position.subCategory?.name ||
                                                "—"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {position.group?.name || "—"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {position.asset?.name || "—"}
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
                            ? "Update Component Position"
                            : "Create Component Position"
                    }
                    subtitle="Component position code will be generated automatically."
                    icon={Layers}
                    onClose={() => !saving && setModalOpen(false)}
                    maxWidth="max-w-4xl"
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
                                        ? "Update Position"
                                        : "Save Position"}
                            </button>
                        </>
                    }
                >
                    <form
                        id="component-position-form"
                        onSubmit={submit}
                        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        <div>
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
                        </div>

                        <div>
                            <label className={labelClass}>
                                Category
                            </label>
                            <select
                                className={inputClass}
                                value={form.category_id}
                                onChange={e =>
                                    handleCategoryChange(e.target.value)
                                }
                            >
                                <option value="">Select Category</option>
                                {categories.map(category => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Sub Category
                            </label>
                            <select
                                className={inputClass}
                                value={form.sub_category_id}
                                disabled={!form.category_id}
                                onChange={e =>
                                    handleSubCategoryChange(e.target.value)
                                }
                            >
                                <option value="">
                                    Select Sub Category
                                </option>
                                {subCategories.map(subCategory => (
                                    <option
                                        key={subCategory.id}
                                        value={subCategory.id}
                                    >
                                        {subCategory.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Asset Group
                            </label>
                            <select
                                className={inputClass}
                                value={form.group_id}
                                disabled={!form.sub_category_id}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        group_id: e.target.value,
                                    })
                                }
                            >
                                <option value="">Select Group</option>
                                {groups.map(group => (
                                    <option
                                        key={group.id}
                                        value={group.id}
                                    >
                                        {group.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Asset
                            </label>
                            <select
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
                    </form>
                </AssetModal>
            )}
        </AssetPageLayout>
    );
}
