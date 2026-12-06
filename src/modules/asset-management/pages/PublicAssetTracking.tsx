import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Activity, CalendarDays, Package, RotateCcw, Truck } from "lucide-react";
import api from "../../../services/api";
import { formatDate, statusClass } from "../helpers";
import type { Asset, AssetHistoryEvent, VehicleList } from "../types";

interface TrackingData {
    asset: Asset;
    current_assignments: Array<{id:number;code:string;assigned_date:string;expected_return_date?:string|null;position?:string|null;assigned_to_type?:string;assigned_to_id?:number|null;assigned_to_name?:string;field_values?:Record<string,any>;vehicle?:VehicleList|null}>;
    history: AssetHistoryEvent[];
}

export default function PublicAssetTrackingPage(){
    const {token}=useParams();
    const [data,setData]=useState<TrackingData|null>(null);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");

    useEffect(()=>{
        let active=true;
        api.get(`/asset-tracking/${token}`).then(response=>{
            if(active)setData(response.data?.data||null);
        }).catch(e=>{
            if(active)setError(e?.response?.status===404?"Asset tracking link is invalid or unavailable.":"Unable to load asset history. Please try again later.");
        }).finally(()=>{if(active)setLoading(false);});
        return()=>{active=false;};
    },[token]);

    if(loading)return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">Loading asset history...</div>;
    if(error||!data)return <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4"><div className="w-full max-w-md rounded-2xl border bg-white p-8 text-center"><Package className="mx-auto text-slate-400" size={38}/><h1 className="mt-3 text-xl font-black text-slate-800">Asset Not Found</h1><p className="mt-2 text-sm text-slate-500">{error||"No tracking information found."}</p></div></div>;

    const asset=data.asset;
    return <main className="min-h-screen bg-slate-50 px-3 py-8 text-slate-800 sm:px-6">
        <div className="mx-auto max-w-4xl">
            <header className="mb-6 flex items-center justify-between"><div><div className="text-xs font-bold uppercase tracking-[.2em] text-indigo-600">Madina Maritime</div><h1 className="mt-1 text-2xl font-black sm:text-3xl">Asset Tracking</h1></div><div className="rounded-xl bg-white p-3 text-indigo-600 shadow-sm"><Package size={26}/></div></header>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
                    <div><div className="text-xs font-bold uppercase tracking-wide text-slate-400">{asset.code}</div><h2 className="mt-1 text-2xl font-black">{asset.name}</h2><p className="mt-1 text-sm text-slate-500">{[asset.brand,asset.model].filter(Boolean).join(" · ")||"Asset record"}</p></div>
                    <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${statusClass(asset.status)}`}>{asset.status}</span>
                </div>
                <div className="grid grid-cols-1 gap-4 border-t border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-3 sm:p-7">
                    <div><div className="text-xs text-slate-400">Serial Number</div><div className="mt-1 font-semibold">{asset.serial_number||"—"}</div></div>
                    <div><div className="text-xs text-slate-400">Purchase Date</div><div className="mt-1 font-semibold">{formatDate(asset.purchase_date)}</div></div>
                    <div><div className="text-xs text-slate-400">Warranty Expiry</div><div className="mt-1 font-semibold">{formatDate(asset.warranty_expiry_date)}</div></div>
                </div>
                {asset.description&&<div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600 sm:px-7">{asset.description}</div>}
            </section>

            <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-5 flex items-center gap-2"><Truck className="text-indigo-600" size={20}/><h2 className="text-lg font-black">Current Assignment</h2></div>
                {data.current_assignments.length===0?<p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">This asset is not currently assigned.</p>:<div className="grid gap-3 sm:grid-cols-2">{data.current_assignments.map(item=><div key={item.id} className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4"><div className="font-bold">{item.assigned_to_name||item.vehicle?.name||"Assigned target"}</div><div className="text-sm capitalize text-slate-600">{item.assigned_to_type||"vehicle"}{item.assigned_to_id?` · ID ${item.assigned_to_id}`:""}</div><div className="mt-2 text-xs text-slate-500">Assigned {formatDate(item.assigned_date)} · Expected return {formatDate(item.expected_return_date)}</div>{item.position&&<div className="mt-1 text-xs text-slate-500">Position: {item.position}</div>}</div>)}</div>}
            </section>

            <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex items-center gap-2"><Activity className="text-indigo-600" size={20}/><h2 className="text-lg font-black">Complete Asset History</h2></div>
                {data.history.length===0?<p className="text-sm text-slate-500">No history available.</p>:<div className="relative ml-2 border-l-2 border-slate-200 pl-6">
                    {data.history.map((event,index)=>{
                        const Icon=event.event_type==="purchased"?Package:event.event_type==="assigned"?Truck:RotateCcw;
                        return <div key={event.id} className={`relative ${index===data.history.length-1?"pb-0":"pb-7"}`}>
                            <div className="absolute -left-[37px] flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-indigo-700 shadow-sm"><Icon size={15}/></div>
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between"><div><h3 className="font-bold">{event.event_title}</h3><p className="mt-1 text-sm text-slate-600">{event.description||"—"}</p>{(event.assigned_to?.name||event.vehicle)&&<div className="mt-2 text-sm text-slate-700"><span className="font-semibold">{event.assigned_to?.name||event.vehicle?.name}</span>{event.assigned_to?.type?` · ${event.assigned_to.type}`:""}{event.vehicle?.registration_number?` · ${event.vehicle.registration_number}`:""}</div>}{event.field_values&&Object.keys(event.field_values).length>0&&<div className="mt-2 space-y-1 text-xs text-slate-500">{Object.entries(event.field_values).map(([key,value])=><div key={key}>{key.replace(/_/g," ")}: {String(value)}</div>)}</div>}</div><div className="flex shrink-0 items-center gap-1 text-xs text-slate-400"><CalendarDays size={13}/>{formatDate(event.event_date)}</div></div>
                            {event.details?.assignment_code&&<div className="mt-2 text-xs text-slate-400">Reference: {event.details.assignment_code}</div>}
                            {event.details?.return_condition&&<div className="mt-1 text-xs text-slate-500">Return condition: {event.details.return_condition}</div>}
                        </div>;
                    })}
                </div>}
            </section>
            <footer className="py-6 text-center text-xs text-slate-400">Public asset record · Madina Maritime</footer>
        </div>
    </main>;
}
