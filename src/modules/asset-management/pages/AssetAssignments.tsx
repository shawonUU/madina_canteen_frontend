import { useEffect, useState } from "react";
import { ClipboardList, Plus, RefreshCw, Search } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import { extractArray, formatDate, getErrorMessage, inputClass, labelClass, statusClass, todayISO } from "../helpers";
import type { Asset, AssetAssignment, AssignmentType, VehicleList } from "../types";

const initial = { asset_id: "", assignment_type: "employee", assigned_to_id: "", assigned_to_name: "", assigned_date: todayISO(), expected_return_date: "", assignment_remarks: "" };

export default function AssetAssignmentsPage() {
    const [rows,setRows]=useState<AssetAssignment[]>([]);
    const [assets,setAssets]=useState<Asset[]>([]);
    const [targetAssets,setTargetAssets]=useState<Asset[]>([]);
    const [vehicles,setVehicles]=useState<VehicleList[]>([]);
    const [types,setTypes]=useState<AssignmentType[]>([]);
    const [search,setSearch]=useState("");
    const [loading,setLoading]=useState(false);
    const [saving,setSaving]=useState(false);
    const [open,setOpen]=useState(false);
    const [form,setForm]=useState({...initial});
    const [fieldValues,setFieldValues]=useState<Record<string,string>>({});

    const load=async()=>{
        setLoading(true);
        try{
            const [a,allAssets,v,r,t]=await Promise.all([
                api.get("/asset-management/assets",{params:{per_page:500,status:"Available"}}),
                api.get("/asset-management/assets",{params:{per_page:500}}),
                api.get("/asset-management/vehicle-lists",{params:{per_page:500,status:"Active"}}),
                api.get("/asset-management/asset-assignments",{params:{per_page:300,...(search?{search}:{})}}),
                api.get("/asset-management/assignment-types")
            ]);
            setAssets(extractArray<Asset>(a.data));setTargetAssets(extractArray<Asset>(allAssets.data));setVehicles(extractArray<VehicleList>(v.data));setRows(extractArray<AssetAssignment>(r.data));setTypes(extractArray<AssignmentType>(t.data));
        }catch(e){console.error(e);setRows([]);}finally{setLoading(false);}
    };
    useEffect(()=>{const t=window.setTimeout(load,250);return()=>window.clearTimeout(t);},[search]);

    const selectedType=types.find(t=>t.code===form.assignment_type);
    const targetOptions=selectedType?.target_type==="vehicle"?vehicles:targetAssets;

    const submit=async(e:React.FormEvent)=>{
        e.preventDefault();setSaving(true);
        try{
            await api.post("/asset-management/asset-assignments",{
                ...form,asset_id:Number(form.asset_id),
                assigned_to_id:form.assigned_to_id?Number(form.assigned_to_id):null,
                expected_return_date:form.expected_return_date||null,
                assignment_remarks:form.assignment_remarks||null,
                field_values:fieldValues
            });
            setOpen(false);setForm({...initial});setFieldValues({});await load();
        }catch(e){alert(getErrorMessage(e,"Unable to assign asset."));}finally{setSaving(false);}
    };

    const changeType=(value:string)=>{setForm({...form,assignment_type:value,assigned_to_id:"",assigned_to_name:""});setFieldValues({});};

    return <AssetPageLayout title="Asset Assignment" subtitle="Assign assets to employees, vehicles, other assets, departments or locations" icon={ClipboardList}
        action={<button onClick={()=>{setForm({...initial});setFieldValues({});setOpen(true);}} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white sm:w-auto"><Plus size={18}/> Assign Asset</button>}>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-black">Assignment History</h2><p className="text-xs text-slate-500">{rows.length} assignment(s)</p></div><div className="flex gap-2"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className={`${inputClass} pl-9`} placeholder="Search asset / assigned to..." value={search} onChange={e=>setSearch(e.target.value)}/></div><button onClick={load} className="rounded-xl border px-3"><RefreshCw size={16}/></button></div></div>
            {loading?<div className="p-12 text-center text-slate-500">Loading...</div>:<div className="overflow-x-auto"><table className="w-full min-w-[950px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Assignment","Asset","Assignment Type","Assigned To","Assigned Date","Expected Return","Status"].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y">{rows.map(r=><tr key={r.id}><td className="px-4 py-3 font-mono font-bold">{r.code}</td><td className="px-4 py-3"><b>{r.asset?.name||`Asset #${r.asset_id}`}</b><div className="text-xs text-slate-400">{r.asset?.code}</div></td><td className="px-4 py-3 capitalize">{r.assignment_type?.name||r.assigned_to_type||"Vehicle"}</td><td className="px-4 py-3">{r.assigned_to_name||r.vehicle?.name||"—"}<div className="text-xs text-slate-400">{r.assigned_to_id?`ID: ${r.assigned_to_id}`:r.vehicle?.registration_number||""}</div></td><td className="px-4 py-3">{formatDate(r.assigned_date)}</td><td className="px-4 py-3">{formatDate(r.expected_return_date)}</td><td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-xs font-bold ${statusClass(r.status)}`}>{r.status}</span></td></tr>)}</tbody></table></div>}
        </section>
        {open&&<AssetModal title="Assign Asset" subtitle="Choose an assignment type. The additional fields will change automatically." icon={ClipboardList} onClose={()=>!saving&&setOpen(false)} maxWidth="max-w-4xl" footer={<><button type="button" onClick={()=>setOpen(false)} className="rounded-xl border px-4 py-2 text-sm">Cancel</button><button form="assignment-form" type="submit" disabled={saving} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">{saving?"Saving...":"Confirm Assignment"}</button></>}>
            <form id="assignment-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><label className={labelClass}>Asset to Assign *</label><select required className={inputClass} value={form.asset_id} onChange={e=>setForm({...form,asset_id:e.target.value})}><option value="">Select available asset</option>{assets.map(a=><option key={a.id} value={a.id}>{a.code} - {a.name}</option>)}</select></div>
                <div><label className={labelClass}>Assignment Type *</label><select required className={inputClass} value={form.assignment_type} onChange={e=>changeType(e.target.value)}>{types.map(t=><option key={t.id} value={t.code}>{t.name}</option>)}</select></div>
                {selectedType?.target_type==="vehicle"||selectedType?.target_type==="asset"?<div><label className={labelClass}>{selectedType.target_type==="vehicle"?"Vehicle":"Parent Asset"} *</label><select required className={inputClass} value={form.assigned_to_id} onChange={e=>{const id=e.target.value;const target=targetOptions.find(x=>x.id===Number(id));setForm({...form,assigned_to_id:id,assigned_to_name:target?.name||""});}}><option value="">Select target</option>{targetOptions.filter(x=>x.id!==Number(form.asset_id)).map(x=><option key={x.id} value={x.id}>{x.code} - {x.name}</option>)}</select></div>:selectedType?.target_type==="employee"?<>
                    <div><label className={labelClass}>Employee ID *</label><input required type="number" min="1" className={inputClass} value={form.assigned_to_id} onChange={e=>setForm({...form,assigned_to_id:e.target.value})} placeholder="Enter employee ID"/></div>
                    <div><label className={labelClass}>Employee Name *</label><input required className={inputClass} value={form.assigned_to_name} onChange={e=>setForm({...form,assigned_to_name:e.target.value})} placeholder="Enter employee name"/></div>
                </>:<div><label className={labelClass}>{selectedType?.name||"Target"} Name *</label><input required className={inputClass} value={form.assigned_to_name} onChange={e=>setForm({...form,assigned_to_name:e.target.value})} placeholder="Enter target name"/></div>}
                <div><label className={labelClass}>Assigned Date *</label><input required type="date" className={inputClass} value={form.assigned_date} onChange={e=>setForm({...form,assigned_date:e.target.value})}/></div>
                <div><label className={labelClass}>Expected Return</label><input type="date" min={form.assigned_date} className={inputClass} value={form.expected_return_date} onChange={e=>setForm({...form,expected_return_date:e.target.value})}/></div>
                {selectedType?.fields?.map(field=><div key={field.key} className={field.type==="textarea"?"sm:col-span-2":""}><label className={labelClass}>{field.label}{field.required?" *":""}</label>{field.type==="select"?<select required={!!field.required} className={inputClass} value={fieldValues[field.key]||""} onChange={e=>setFieldValues({...fieldValues,[field.key]:e.target.value})}><option value="">Select</option>{(field.options||[]).map(o=><option key={o}>{o}</option>)}</select>:field.type==="textarea"?<textarea required={!!field.required} rows={2} className={inputClass} value={fieldValues[field.key]||""} onChange={e=>setFieldValues({...fieldValues,[field.key]:e.target.value})}/>:<input required={!!field.required} type={["date","number"].includes(field.type)?field.type:"text"} className={inputClass} value={fieldValues[field.key]||""} onChange={e=>setFieldValues({...fieldValues,[field.key]:e.target.value})}/>}</div>)}
                <div className="sm:col-span-2"><label className={labelClass}>General Remarks</label><textarea rows={2} className={inputClass} value={form.assignment_remarks} onChange={e=>setForm({...form,assignment_remarks:e.target.value})}/></div>
            </form>
        </AssetModal>}
    </AssetPageLayout>;
}
