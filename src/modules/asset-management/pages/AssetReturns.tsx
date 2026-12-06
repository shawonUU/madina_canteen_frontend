import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardCheck, RefreshCw, RotateCcw, Search } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import { extractArray, formatDate, getErrorMessage, inputClass, labelClass } from "../helpers";
import type { AssetAssignment, ReturnCondition } from "../types";

export default function AssetReturnsPage(){
    const [rows,setRows]=useState<AssetAssignment[]>([]);
    const [search,setSearch]=useState("");
    const [loading,setLoading]=useState(false);
    const [selected,setSelected]=useState<AssetAssignment|null>(null);
    const [returnedDate,setReturnedDate]=useState(new Date().toISOString().slice(0,10));
    const [condition,setCondition]=useState<ReturnCondition>("Good");
    const [remarks,setRemarks]=useState("");
    const [saving,setSaving]=useState(false);

    const load=async()=>{
        setLoading(true);
        try{const r=await api.get("/asset-management/asset-returns",{params:{per_page:200}});const data=extractArray<AssetAssignment>(r.data);setRows(data.filter(x=>!search||`${x.asset?.name} ${x.asset?.code} ${x.assigned_to_name} ${x.code}`.toLowerCase().includes(search.toLowerCase())));}
        catch(e){console.error(e);setRows([]);}finally{setLoading(false);}
    };
    useEffect(()=>{const t=window.setTimeout(load,200);return()=>window.clearTimeout(t);},[search]);

    const submit=async(e:React.FormEvent)=>{
        e.preventDefault();if(!selected)return;setSaving(true);
        try{await api.post("/asset-management/asset-returns",{assignment_id:selected.id,returned_date:returnedDate,return_condition:condition,return_remarks:remarks||null});setSelected(null);setRemarks("");await load();}
        catch(e){alert(getErrorMessage(e,"Unable to return asset."));}finally{setSaving(false);}
    };

    return <AssetPageLayout title="Asset Return" subtitle="Close active assignments and receive assets back from any assigned target" icon={RotateCcw}>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-black">Assets Currently Assigned</h2><p className="text-xs text-slate-500">{rows.length} active assignment(s)</p></div><div className="flex gap-2"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className={`${inputClass} pl-9`} placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)}/></div><button onClick={load} className="rounded-xl border px-3"><RefreshCw size={16}/></button></div></div>
            {loading?<div className="p-12 text-center text-slate-500">Loading...</div>:rows.length===0?<div className="p-12 text-center text-slate-500">No assets waiting for return.</div>:<div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Assignment","Asset","Assigned To","Assigned Date","Expected Return","Action"].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y">{rows.map(r=><tr key={r.id}><td className="px-4 py-3 font-mono">{r.code}</td><td className="px-4 py-3"><b>{r.asset?.name||`Asset #${r.asset_id}`}</b><div className="text-xs text-slate-400">{r.asset?.code}</div></td><td className="px-4 py-3">{r.assigned_to_name||r.vehicle?.name||"—"}<div className="text-xs text-slate-400 capitalize">{r.assigned_to_type||"vehicle"}{r.assigned_to_id?` · ID ${r.assigned_to_id}`:""}</div></td><td className="px-4 py-3">{formatDate(r.assigned_date)}</td><td className="px-4 py-3">{formatDate(r.expected_return_date)}</td><td className="px-4 py-3"><button onClick={()=>{setSelected(r);setReturnedDate(new Date().toISOString().slice(0,10));setCondition("Good");setRemarks("");}} className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700"><CheckCircle2 size={15}/> Receive Return</button></td></tr>)}</tbody></table></div>}
        </section>
        {selected&&<AssetModal title="Return Asset" subtitle={`${selected.asset?.name||"Asset"} from ${selected.assigned_to_name||selected.vehicle?.name||"assigned target"}`} icon={ClipboardCheck} onClose={()=>!saving&&setSelected(null)} footer={<><button onClick={()=>setSelected(null)} className="rounded-xl border px-4 py-2 text-sm">Cancel</button><button form="return-form" disabled={saving} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">{saving?"Saving...":"Confirm Return"}</button></>}>
            <form id="return-form" onSubmit={submit} className="space-y-4">
                <div><label className={labelClass}>Return Date *</label><input required type="date" min={selected.assigned_date.slice(0,10)} value={returnedDate} onChange={e=>setReturnedDate(e.target.value)} className={inputClass}/></div>
                <div><label className={labelClass}>Condition *</label><select required value={condition} onChange={e=>setCondition(e.target.value as ReturnCondition)} className={inputClass}><option value="Good">Good</option><option value="Damaged">Damaged</option><option value="Needs Repair">Needs Repair</option></select></div>
                <div><label className={labelClass}>Return Remarks</label><textarea rows={3} value={remarks} onChange={e=>setRemarks(e.target.value)} className={inputClass}/></div>
            </form>
        </AssetModal>}
    </AssetPageLayout>;
}
