import { useRef, useState } from "react";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import { Camera, CameraOff, ScanLine } from "lucide-react";
import AssetPageLayout from "../components/AssetPageLayout";

export default function AssetCodeScannerPage() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const controlsRef = useRef<IScannerControls | null>(null);
    const readerRef = useRef<BrowserMultiFormatReader | null>(null);
    const [running,setRunning]=useState(false);
    const [error,setError]=useState("");
    const [manual,setManual]=useState("");

    const stop=()=>{
        controlsRef.current?.stop();
        controlsRef.current=null;
        // readerRef.current?.reset();
        readerRef.current=null;
        if(videoRef.current?.srcObject){
            (videoRef.current.srcObject as MediaStream).getTracks().forEach(track=>track.stop());
            videoRef.current.srcObject=null;
        }
        setRunning(false);
    };

    const openResult=(raw:string)=>{
        const value=raw.trim();
        if(!value)return;
        if(/^https?:\/\//i.test(value)){stop();window.location.assign(value);return;}
        setManual(value);
        setError("Scanned value is not a URL. The label must contain the public asset tracking URL.");
        stop();
    };

    const start=async()=>{
        setError("");
        if(!navigator.mediaDevices?.getUserMedia){setError("Camera access is unavailable. Open this page over HTTPS in a supported browser.");return;}
        try{
            const reader=new BrowserMultiFormatReader();
            readerRef.current=reader;
            if(!videoRef.current)throw new Error("Camera preview is not ready.");
            const controls=await reader.decodeFromVideoDevice(undefined,videoRef.current,(result)=>{
                if(result)openResult(result.getText());
            });
            controlsRef.current=controls;
            setRunning(true);
        }catch(e:any){
            setError(e?.message||"Unable to start camera. Check camera permission and try again.");
            stop();
        }
    };

    return <AssetPageLayout title="QR Code / Barcode Scanner" subtitle="Scan an asset label to open its public tracking history" icon={ScanLine}>
        <div className="mx-auto max-w-3xl space-y-4">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center justify-between"><div><h2 className="font-black text-slate-800">Scan Asset Code</h2><p className="text-sm text-slate-500">Point your camera at the asset QR code or barcode.</p></div><ScanLine className="text-indigo-600" size={26}/></div>
                <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-950">
                    <video ref={videoRef} playsInline muted className="h-full w-full object-contain"/>
                    {!running&&<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-300"><Camera size={38}/><span className="text-sm">Camera preview</span></div>}
                    {running&&<div className="pointer-events-none absolute inset-8 rounded-xl border-2 border-emerald-400"><div className="absolute left-0 right-0 top-1/2 border-t border-emerald-400"/></div>}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    {!running?<button onClick={start} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white"><Camera size={17}/> Start Camera</button>:<button onClick={stop} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700"><CameraOff size={17}/> Stop Camera</button>}
                </div>
                {error&&<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <h3 className="font-bold text-slate-800">Open Tracking URL Manually</h3>
                <p className="mt-1 text-xs text-slate-500">If camera scanning is unavailable, paste or enter the public asset URL.</p>
                <form className="mt-3 flex flex-col gap-2 sm:flex-row" onSubmit={e=>{e.preventDefault();openResult(manual);}}>
                    <input value={manual} onChange={e=>setManual(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400" placeholder="https://support.madinameritime.com/asset-tracking/..."/>
                    <button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white">Open History</button>
                </form>
            </section>
        </div>
    </AssetPageLayout>;
}
