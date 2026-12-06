import { useEffect, useState } from "react";
import { ClipboardList, Plus, Save, Trash2 } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import { extractArray, getErrorMessage, inputClass, labelClass } from "../helpers";
import type { AssignmentType } from "../types";

type DynamicField={key:string;label:string;type:string;required:boolean;options?:string[]};
export default function AssignmentTypesPage(){
    const [types,setTypes]=useState<AssignmentType[]>([]);
    const [selected,setSelected]=useState<number>(0);
    const [name,setName]=useState("");
    const [fields,setFields]=useState<DynamicField[]>([]);
    const [loading,setLoading]=useState(false);
    const [saving,setSaving]=useState(false);
    const load=async()=>{setLoading(true);try{const r=await api.get("/asset-management/assignment-types");const data=extractArray<AssignmentType>(r.data);setTypes(data);if(data.length){const current=data.find(x=>x.id===selected)||data[0];setSelected(current.id);setName(current.name);setFields((current.fields||[]).map(f=>({...f,required:!!f.required,options:f.options||[]})));}}catch(e){console.error(e);}finally{setLoading(false);}};
    useEffect(()=>{load();},[]);
    const choose=(id:number)=>{const t=types.find(x=>x.id===id);if(!t)return;setSelected(id);setName(t.name);setFields((t.fields||[]).map(f=>({...f,required:!!f.required,options:f.options||[]})));};
    const update=(index:number,key:keyof DynamicField,value:any)=>setFields(old=>old.map((f,i)=>i===index?{...f,[key]:value}:f));
    const save=async()=>{setSaving(true);try{await api.put(`/asset-management/assignment-types/${selected}`,{name,fields});alert("Assignment fields saved.");await load();}catch(e){alert(getErrorMessage(e,"Unable to save assignment fields."));}finally{setSaving(false);}};
    return <AssetPageLayout title="Assignment Types & Fields" subtitle="Configure the dynamic form fields used by each assignment type" icon={ClipboardList} action={<button onClick={save} disabled={saving||!selected} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white"><Save size={17}/>{saving?"Saving...":"Save Configuration"}</button>}>
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"><h2 className="px-2 py-2 font-black">Assignment Types</h2>{types.map(t=><button key={t.id} onClick={()=>choose(t.id)} className={`mb-1 w-full rounded-xl px-3 py-3 text-left text-sm ${selected===t.id?"bg-indigo-50 font-bold text-indigo-700":"text-slate-600 hover:bg-slate-50"}`}><span className="block">{t.name}</span><span className="text-xs opacity-60">{t.target_type}</span></button>)}</section>
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                {loading?<div className="p-8 text-center">Loading...</div>:!selected?<div className="p-8 text-center text-slate-500">No assignment types found.</div>:<>
                    <div className="mb-5 grid gap-3 sm:grid-cols-2"><div><label className={labelClass}>Assignment Type Name</label><input className={inputClass} value={name} onChange={e=>setName(e.target.value)}/></div><div><label className={labelClass}>Target Entity</label><input disabled className={`${inputClass} bg-slate-50`} value={types.find(t=>t.id===selected)?.target_type||""}/></div></div>
                    <div className="mb-3 flex items-center justify-between"><div><h2 className="font-black">Dynamic Fields</h2><p className="text-xs text-slate-500">These fields will appear automatically in the assignment form.</p></div><button onClick={()=>setFields(old=>[...old,{key:"field_"+Date.now(),label:"New Field",type:"text",required:false,options:[]}])} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold"><Plus size={15}/> Add Field</button></div>
                    <div className="space-y-3">{fields.map((f,i)=><div key={`${selected}-${i}`} className="rounded-xl border border-slate-200 p-3"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><div><label className={labelClass}>Field Label</label><input className={inputClass} value={f.label} onChange={e=>update(i,"label",e.target.value)}/></div><div><label className={labelClass}>Field Key</label><input className={inputClass} value={f.key} onChange={e=>update(i,"key",e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,"_"))}/></div><div><label className={labelClass}>Input Type</label><select className={inputClass} value={f.type} onChange={e=>update(i,"type",e.target.value)}>{["text","textarea","number","date","select"].map(x=><option key={x}>{x}</option>)}</select></div><div className="flex items-end justify-between"><label className="flex items-center gap-2 pb-3 text-sm"><input type="checkbox" checked={f.required} onChange={e=>update(i,"required",e.target.checked)}/> Required</label><button onClick={()=>setFields(old=>old.filter((_,j)=>j!==i))} className="mb-2 rounded-lg bg-rose-50 p-2 text-rose-600"><Trash2 size={16}/></button></div></div>{f.type==="select"&&<div className="mt-3"><label className={labelClass}>Options (comma separated)</label><input className={inputClass} value={(f.options||[]).join(", ")} onChange={e=>update(i,"options",e.target.value.split(",").map(x=>x.trim()).filter(Boolean))}/></div>}</div>)}</div>
                </>}
            </section>
        </div>
    </AssetPageLayout>;
}
