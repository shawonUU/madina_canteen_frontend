import { useEffect, useState } from "react";
import { ClipboardList, Plus, RefreshCw, Search } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import { extractArray, formatDate, getErrorMessage, inputClass, labelClass, statusClass, todayISO } from "../helpers";
import type { Asset, AssetAssignment, VehicleList } from "../types";

const initial = { asset_id: "", vehicle_id: "", assigned_date: todayISO(), expected_return_date: "", position: "", assignment_remarks: "" };

export default function AssetAssignmentsPage() {
    const [rows,setRows]=useState<AssetAssignment[]>([]);
    const [assets,setAssets]=useState<Asset[]>([]);
    const [vehicles,setVehicles]=useState<VehicleList[]>([]);
    const [search,setSearch]=useState("");
    const [loading,setLoading]=useState(false);
    const [saving,setSaving]=useState(false);
    const [open,setOpen]=useState(false);
    const [form,setForm]=useState({...initial});

    const load=async()=>{
        setLoading(true);
        try{
            const [a,v,r]=await Promise.all([
                api.get("/asset-management/assets",{params:{per_page:300,status:"Available"}}),
                api.get("/asset-management/vehicle-lists",{params:{per_page:300,status:"Active"}}),
                api.get("/asset-management/asset-assignments",{params:{per_page:200,...(search?{search}:{})}})
            ]);
            setAssets(extractArray<Asset>(a.data));setVehicles(extractArray<VehicleList>(v.data));setRows(extractArray<AssetAssignment>(r.data));
        }catch(e){console.error(e);setRows([]);}finally{setLoading(false);}
    };
    useEffect(()=>{const t=window.setTimeout(load,250);return()=>window.clearTimeout(t);},[search]);

    const submit=async(e:React.FormEvent)=>{
        e.preventDefault();setSaving(true);
        try{
            await api.post("/asset-management/asset-assignments",{...form,asset_id:Number(form.asset_id),vehicle_id:Number(form.vehicle_id),expected_return_date:form.expected_return_date||null,position:form.position||null,assignment_remarks:form.assignment_remarks||null});
            setOpen(false);setForm({...initial});await load();
        }catch(e){alert(getErrorMessage(e,"Unable to assign asset."));}finally{setSaving(false);}
    };

    return <AssetPageLayout title="Asset Assignment" subtitle="Assign registered assets to company vehicles" icon={ClipboardList}
        action={<button onClick={()=>setOpen(true)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white sm:w-auto"><Plus size={18}/> Assign Asset</button>}>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-black">Assignment History</h2><p className="text-xs text-slate-500">{rows.length} assignment(s)</p></div><div className="flex gap-2"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className={`${inputClass} pl-9`} placeholder="Search asset / vehicle..." value={search} onChange={e=>setSearch(e.target.value)}/></div><button onClick={load} className="rounded-xl border px-3"><RefreshCw size={16}/></button></div></div>
            {loading?<div className="p-12 text-center text-slate-500">Loading...</div>:<div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Assignment","Asset","Assigned Vehicle","Assigned Date","Expected Return","Status"].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y">{rows.map(r=><tr key={r.id}><td className="px-4 py-3 font-mono font-bold">{r.code}</td><td className="px-4 py-3"><b>{r.asset?.name||`Asset #${r.asset_id}`}</b><div className="text-xs text-slate-400">{r.asset?.code}</div></td><td className="px-4 py-3">{r.vehicle?.name||`Vehicle #${r.vehicle_id}`}<div className="text-xs text-slate-400">{r.vehicle?.registration_number}</div></td><td className="px-4 py-3">{formatDate(r.assigned_date)}</td><td className="px-4 py-3">{formatDate(r.expected_return_date)}</td><td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-xs font-bold ${statusClass(r.status)}`}>{r.status}</span></td></tr>)}</tbody></table></div>}
        </section>
        {open&&<AssetModal title="Assign Asset to Vehicle" subtitle="Select an available asset and active vehicle." icon={ClipboardList} onClose={()=>!saving&&setOpen(false)} footer={<><button onClick={()=>setOpen(false)} className="rounded-xl border px-4 py-2 text-sm">Cancel</button><button form="assignment-form" disabled={saving} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">{saving?"Saving...":"Confirm Assignment"}</button></>}>
            <form id="assignment-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><label className={labelClass}>Asset *</label><select required className={inputClass} value={form.asset_id} onChange={e=>setForm({...form,asset_id:e.target.value})}><option value="">Select available asset</option>{assets.map(a=><option key={a.id} value={a.id}>{a.code} - {a.name}</option>)}</select></div>
                <div className="sm:col-span-2"><label className={labelClass}>Vehicle *</label><select required className={inputClass} value={form.vehicle_id} onChange={e=>setForm({...form,vehicle_id:e.target.value})}><option value="">Select vehicle</option>{vehicles.map(v=><option key={v.id} value={v.id}>{v.name} {v.registration_number?`(${v.registration_number})`:""}</option>)}</select></div>
                <div><label className={labelClass}>Assigned Date *</label><input required type="date" className={inputClass} value={form.assigned_date} onChange={e=>setForm({...form,assigned_date:e.target.value})}/></div>
                <div><label className={labelClass}>Expected Return</label><input type="date" min={form.assigned_date} className={inputClass} value={form.expected_return_date} onChange={e=>setForm({...form,expected_return_date:e.target.value})}/></div>
                <div><label className={labelClass}>Vehicle Position</label><select className={inputClass} value={form.position} onChange={e=>setForm({...form,position:e.target.value})}><option value="">Not specified</option>{["Front-Left","Front-Right","Rear-Left","Rear-Right"].map(p=><option key={p}>{p}</option>)}</select></div>
                <div><label className={labelClass}>Remarks</label><input className={inputClass} value={form.assignment_remarks} onChange={e=>setForm({...form,assignment_remarks:e.target.value})}/></div>
            </form>
        </AssetModal>}
    </AssetPageLayout>;
}
