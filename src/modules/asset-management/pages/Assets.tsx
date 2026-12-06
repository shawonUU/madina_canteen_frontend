import { useEffect, useState } from "react";
import { Barcode, Edit, Package, Plus, QrCode, RefreshCw, Search, Trash2, Printer, Copy } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import { extractArray, extractObject, formatDate, getErrorMessage, inputClass, labelClass, statusClass } from "../helpers";
import type { Asset, AssetCategory } from "../types";

const blank = {
    name: "", category_id: "", brand: "", model: "", serial_number: "",
    purchase_date: new Date().toISOString().slice(0, 10), purchase_price: "0",
    supplier_name: "", invoice_number: "", warranty_expiry_date: "",
    image: "", description: "", remarks: "",
};

const money = (value: string | number) => Number(value || 0).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AssetsPage() {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [categories, setCategories] = useState<AssetCategory[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [form, setForm] = useState({ ...blank });
    const [codeAsset, setCodeAsset] = useState<Asset | null>(null);
    const [codeType, setCodeType] = useState<"barcode" | "qr-code" | null>(null);
    const [codeUrl, setCodeUrl] = useState("");
    const [publicUrl, setPublicUrl] = useState("");

    const load = async () => {
        setLoading(true);
        try {
            const [response, categoryResponse] = await Promise.all([
                api.get("/asset-management/assets", { params: { per_page: 100, ...(search ? { search } : {}), ...(status ? { status } : {}), ...(categoryFilter ? { category_id: categoryFilter } : {}) } }),
                api.get("/asset-management/asset-categories", { params: { per_page: 200, active_only: true } }),
            ]);
            setCategories(extractArray<AssetCategory>(categoryResponse.data));
            setAssets(extractArray<Asset>(response.data));
        } catch (error) {
            console.error(error);
            setAssets([]);
        } finally { setLoading(false); }
    };

    useEffect(() => {
        const timer = window.setTimeout(load, 250);
        return () => window.clearTimeout(timer);
    }, [search, status, categoryFilter]);

    const openCreate = () => { setEditId(null); setForm({ ...blank }); setModalOpen(true); };
    const openEdit = (asset: Asset) => {
        setEditId(asset.id);
        setForm({
            name: asset.name || "", category_id: asset.category_id ? String(asset.category_id) : "", brand: asset.brand || "", model: asset.model || "",
            serial_number: asset.serial_number || "", purchase_date: asset.purchase_date?.slice(0, 10) || "",
            purchase_price: String(asset.purchase_price ?? 0), supplier_name: asset.supplier_name || "",
            invoice_number: asset.invoice_number || "", warranty_expiry_date: asset.warranty_expiry_date?.slice(0, 10) || "",
            image: asset.image || "", description: asset.description || "", remarks: asset.remarks || "",
        });
        setModalOpen(true);
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setSaving(true);
        const payload = {
            ...form, name: form.name.trim(), category_id: form.category_id ? Number(form.category_id) : null, purchase_price: Number(form.purchase_price || 0),
            brand: form.brand || null, model: form.model || null, serial_number: form.serial_number || null,
            supplier_name: form.supplier_name || null, invoice_number: form.invoice_number || null,
            warranty_expiry_date: form.warranty_expiry_date || null, image: form.image || null,
            description: form.description || null, remarks: form.remarks || null,
        };
        try {
            if (editId) await api.put(`/asset-management/assets/${editId}`, payload);
            else await api.post("/asset-management/assets", payload);
            setModalOpen(false);
            await load();
        } catch (error) { alert(getErrorMessage(error, "Unable to save asset.")); }
        finally { setSaving(false); }
    };

    const remove = async (asset: Asset) => {
        if (!window.confirm(`Delete ${asset.name}?`)) return;
        try { await api.delete(`/asset-management/assets/${asset.id}`); await load(); }
        catch (error) { alert(getErrorMessage(error, "Unable to delete asset.")); }
    };

    const openCode = async (asset: Asset, type: "barcode" | "qr-code") => {
        setCodeAsset(asset); setCodeType(type); setCodeUrl(""); setPublicUrl("");
        try {
            const response = await api.get(`/asset-management/assets/${asset.id}/${type}`, { responseType: "text" });
            const svg = typeof response.data === "string" ? response.data : await response.data.text();
            const blobUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
            setCodeUrl(blobUrl);
            const tracking = await api.get(`/asset-management/assets/${asset.id}`);
            const row = extractObject<Asset>(tracking.data);
            const frontend = import.meta.env.VITE_PUBLIC_ASSET_URL || "https://support.madinameritime.com";
            if (row.public_token) setPublicUrl(`${frontend.replace(/\/$/, "")}/asset-tracking/${row.public_token}`);
        } catch (error) {
            console.error(error);
            alert(getErrorMessage(error, `Unable to generate ${type}.`));
            setCodeType(null);
        }
    };

    useEffect(() => () => { if (codeUrl) URL.revokeObjectURL(codeUrl); }, [codeUrl]);

    return (
        <AssetPageLayout title="Asset Register" subtitle="Create assets, generate tracking codes and manage asset records" icon={Package}
            action={<button onClick={openCreate} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white sm:w-auto"><Plus size={18}/> Add Asset</button>}>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div><h2 className="font-black text-slate-800">Assets</h2><p className="text-xs text-slate-500">{assets.length} record(s)</p></div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative sm:w-64"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className={`${inputClass} pl-9`} placeholder="Search assets..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
                        <select className={inputClass} value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}><option value="">All Categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
                        <select className={inputClass} value={status} onChange={e=>setStatus(e.target.value)}><option value="">All Status</option>{["Available","Assigned","Damaged","Maintenance","Disposed"].map(x=><option key={x}>{x}</option>)}</select>
                        <button onClick={load} className="rounded-xl border px-3 py-2 text-sm"><RefreshCw size={16}/></button>
                    </div>
                </div>
                {loading ? <div className="p-12 text-center text-slate-500">Loading assets...</div> : assets.length === 0 ? <div className="p-12 text-center text-slate-500">No assets found.</div> :
                    <div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Asset","Category","Serial Number","Purchase Date","Purchase Price","Status","Codes","Actions"].map(x=><th className="px-4 py-3" key={x}>{x}</th>)}</tr></thead>
                        <tbody className="divide-y divide-slate-100">{assets.map(asset=><tr key={asset.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3"><div className="font-bold text-slate-800">{asset.name}</div><div className="text-xs text-slate-500">{asset.code} · {[asset.brand,asset.model].filter(Boolean).join(" ")}</div></td>
                            <td className="px-4 py-3">{asset.category?.name || "Uncategorized"}</td><td className="px-4 py-3">{asset.serial_number || "—"}</td><td className="px-4 py-3">{formatDate(asset.purchase_date)}</td><td className="px-4 py-3">{money(asset.purchase_price)}</td>
                            <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClass(asset.status)}`}>{asset.status}</span></td>
                            <td className="px-4 py-3"><div className="flex gap-2"><button title="Barcode" onClick={()=>openCode(asset,"barcode")} className="rounded-lg bg-slate-100 p-2"><Barcode size={17}/></button><button title="QR Code" onClick={()=>openCode(asset,"qr-code")} className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><QrCode size={17}/></button></div></td>
                            <td className="px-4 py-3"><div className="flex justify-end gap-2"><button onClick={()=>openEdit(asset)} className="rounded-lg bg-blue-50 p-2 text-blue-600"><Edit size={16}/></button><button onClick={()=>remove(asset)} className="rounded-lg bg-rose-50 p-2 text-rose-600"><Trash2 size={16}/></button></div></td>
                        </tr>)}</tbody>
                    </table></div>}
            </section>

            {modalOpen && <AssetModal title={editId ? "Update Asset" : "Create Asset"} subtitle="Asset barcode and QR code will be generated automatically." icon={Package} onClose={()=>!saving&&setModalOpen(false)} maxWidth="max-w-5xl"
                footer={<><button onClick={()=>setModalOpen(false)} className="rounded-xl border px-4 py-2.5 text-sm">Cancel</button><button form="asset-form" type="submit" disabled={saving} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white">{saving?"Saving...":editId?"Update Asset":"Save Asset"}</button></>}>
                <form id="asset-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div><label className={labelClass}>Asset Name *</label><input required className={inputClass} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
                    <div><label className={labelClass}>Category</label><select className={inputClass} value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})}><option value="">Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                    <div><label className={labelClass}>Brand</label><input className={inputClass} value={form.brand} onChange={e=>setForm({...form,brand:e.target.value})}/></div>
                    <div><label className={labelClass}>Model</label><input className={inputClass} value={form.model} onChange={e=>setForm({...form,model:e.target.value})}/></div>
                    <div><label className={labelClass}>Serial Number</label><input className={inputClass} value={form.serial_number} onChange={e=>setForm({...form,serial_number:e.target.value})}/></div>
                    <div><label className={labelClass}>Purchase Date *</label><input required type="date" className={inputClass} value={form.purchase_date} onChange={e=>setForm({...form,purchase_date:e.target.value})}/></div>
                    <div><label className={labelClass}>Purchase Price *</label><input required type="number" min="0" step="0.01" className={inputClass} value={form.purchase_price} onChange={e=>setForm({...form,purchase_price:e.target.value})}/></div>
                    <div><label className={labelClass}>Supplier</label><input className={inputClass} value={form.supplier_name} onChange={e=>setForm({...form,supplier_name:e.target.value})}/></div>
                    <div><label className={labelClass}>Invoice Number</label><input className={inputClass} value={form.invoice_number} onChange={e=>setForm({...form,invoice_number:e.target.value})}/></div>
                    <div><label className={labelClass}>Warranty Expiry</label><input type="date" className={inputClass} value={form.warranty_expiry_date} onChange={e=>setForm({...form,warranty_expiry_date:e.target.value})}/></div>
                    <div><label className={labelClass}>Image Path / URL</label><input className={inputClass} value={form.image} onChange={e=>setForm({...form,image:e.target.value})}/></div>
                    <div className="sm:col-span-2"><label className={labelClass}>Description</label><textarea rows={2} className={inputClass} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
                    <div className="sm:col-span-2 lg:col-span-3"><label className={labelClass}>Remarks</label><textarea rows={2} className={inputClass} value={form.remarks} onChange={e=>setForm({...form,remarks:e.target.value})}/></div>
                </form>
            </AssetModal>}

            {codeType && codeAsset && <AssetModal title={codeType === "barcode" ? "Asset Barcode" : "Asset QR Code"} subtitle={`${codeAsset.name} · ${codeAsset.code}`} icon={codeType === "barcode" ? Barcode : QrCode} onClose={()=>{setCodeType(null);setCodeAsset(null);setCodeUrl("");}} footer={<button onClick={()=>codeUrl&&window.open(codeUrl,"_blank")} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white"><Printer size={15} className="mr-2 inline"/>Print / Open</button>}>
                <div className="py-3 text-center">{codeUrl ? <img src={codeUrl} alt={codeType} className="mx-auto max-h-72 max-w-full object-contain"/> : <p className="py-12 text-slate-500">Generating...</p>}
                    {publicUrl && <div className="mt-4 break-all rounded-xl bg-slate-50 p-3 text-left text-xs"><div className="mb-1 font-bold text-slate-600">Public Tracking URL</div><a href={publicUrl} target="_blank" rel="noreferrer" className="text-indigo-600 underline">{publicUrl}</a><button onClick={()=>navigator.clipboard.writeText(publicUrl)} className="ml-2 inline-flex items-center gap-1 text-indigo-600"><Copy size={13}/>Copy</button></div>}
                </div>
            </AssetModal>}
        </AssetPageLayout>
    );
}
