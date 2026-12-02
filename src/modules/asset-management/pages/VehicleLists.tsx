import { useEffect, useState } from "react";
import { CarFront, Edit, Plus, RefreshCw, Search, Save, Trash2 } from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import { extractArray, formatDate, getErrorMessage, inputClass, labelClass, statusClass } from "../helpers";
import type { RecordStatus, VehicleList } from "../types";

const initialForm = {
    name: "",
    registration_number: "",
    vehicle_type: "",
    chassis_number: "",
    engine_number: "",
    manufacture_year: "",
    fuel_type: "",
    fitness_expiry_date: "",
    tax_token_expiry_date: "",
    insurance_expiry_date: "",
    remarks: "",
    status: "Active" as RecordStatus,
};

export default function VehicleListsPage() {
    const [vehicles, setVehicles] = useState<VehicleList[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [form, setForm] = useState({ ...initialForm });

    const loadData = async () => {
        try {
            setLoading(true);
            const vehicleResponse = await api.get("/asset-management/vehicle-lists", { params: { per_page: 100, ...(search.trim() ? { search: search.trim() } : {}), ...(filterStatus ? { status: filterStatus } : {}) } });
            setVehicles(extractArray<VehicleList>(vehicleResponse.data));
        } catch (error) {
            console.error("Failed to load vehicle lists:", error);
            setVehicles([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = window.setTimeout(() => loadData(), 250);
        return () => window.clearTimeout(timer);
    }, [search, filterStatus]);

    const openCreateModal = () => {
        setEditId(null);
        setForm({ ...initialForm });
        setModalOpen(true);
    };

    const openEditModal = (vehicle: VehicleList) => {
        setEditId(vehicle.id);
        setForm({
            name: vehicle.name || "",
            registration_number: vehicle.registration_number || "",
            vehicle_type: vehicle.vehicle_type || "",
            chassis_number: vehicle.chassis_number || "",
            engine_number: vehicle.engine_number || "",
            manufacture_year: vehicle.manufacture_year ? String(vehicle.manufacture_year) : "",
            fuel_type: vehicle.fuel_type || "",
            fitness_expiry_date: vehicle.fitness_expiry_date?.slice(0, 10) || "",
            tax_token_expiry_date: vehicle.tax_token_expiry_date?.slice(0, 10) || "",
            insurance_expiry_date: vehicle.insurance_expiry_date?.slice(0, 10) || "",
            remarks: vehicle.remarks || "",
            status: vehicle.status || "Active",
        });
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;
        setModalOpen(false);
        setEditId(null);
        setForm({ ...initialForm });
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!form.name.trim()) {
            alert("Please enter the vehicle name");
            return;
        }

        try {
            setSaving(true);
            const payload = {
                name: form.name.trim(),
                registration_number: form.registration_number.trim(),
                vehicle_type: form.vehicle_type.trim() || null,
                chassis_number: form.chassis_number.trim() || null,
                engine_number: form.engine_number.trim() || null,
                manufacture_year: form.manufacture_year ? Number(form.manufacture_year) : null,
                fuel_type: form.fuel_type.trim() || null,
                fitness_expiry_date: form.fitness_expiry_date || null,
                tax_token_expiry_date: form.tax_token_expiry_date || null,
                insurance_expiry_date: form.insurance_expiry_date || null,
                remarks: form.remarks.trim() || null,
                status: form.status,
            };

            if (editId !== null) {
                await api.put(`/asset-management/vehicle-lists/${editId}`, payload);
                alert("Vehicle information updated successfully.");
            } else {
                await api.post("/asset-management/vehicle-lists", payload);
                alert("Vehicle information created successfully.");
            }

            setModalOpen(false);
            setEditId(null);
            setForm({ ...initialForm });
            await loadData();
        } catch (error) {
            console.error("Failed to save vehicle:", error);
            alert(getErrorMessage(error, "Failed to save vehicle information."));
        } finally {
            setSaving(false);
        }
    };

    const deleteVehicle = async (vehicle: VehicleList) => {
        if (!window.confirm(`Delete vehicle details for ${vehicle.name}?`)) return;
        try {
            await api.delete(`/asset-management/vehicle-lists/${vehicle.id}`);
            alert("Vehicle details deleted successfully.");
            await loadData();
        } catch (error) {
            console.error("Failed to delete vehicle:", error);
            alert(getErrorMessage(error, "Failed to delete vehicle details."));
        }
    };


    return (
        <AssetPageLayout
            title="Vehicle List"
            subtitle="Maintain vehicle registration and compliance information"
            icon={CarFront}
            action={<button type="button" onClick={openCreateModal} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"><Plus size={18} /> Add Vehicle</button>}
        >
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div><h2 className="text-base font-black text-slate-800">Vehicle Register</h2><p className="mt-0.5 text-xs text-slate-500">{vehicles.length} vehicle record{vehicles.length === 1 ? "" : "s"}</p></div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative sm:w-64"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search registration / chassis..." className={`${inputClass} pl-9`} /></div>
                        <select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"><option value="">All Statuses</option><option value="Active">Active</option><option value="Inactive">Inactive</option></select>
                        <button type="button" onClick={loadData} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh</button>
                    </div>
                </div>

                {loading ? <div className="py-16 text-center text-sm text-slate-500"><RefreshCw size={22} className="mx-auto mb-2 animate-spin text-indigo-500" />Loading vehicles...</div> : vehicles.length === 0 ? <div className="py-16 text-center"><CarFront size={25} className="mx-auto text-slate-300" /><p className="mt-3 font-bold text-slate-700">No vehicles found</p><p className="mt-1 text-sm text-slate-400">Add a vehicle before assigning assets to it.</p></div> : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[970px] text-left text-sm">
                            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3 font-bold">Vehicle</th><th className="px-4 py-3 font-bold">Asset</th><th className="px-4 py-3 font-bold">Chassis / Engine</th><th className="px-4 py-3 font-bold">Fuel / Year</th><th className="px-4 py-3 font-bold">Fitness Expiry</th><th className="px-4 py-3 font-bold">Status</th><th className="px-4 py-3 text-right font-bold">Actions</th></tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {vehicles.map((vehicle) => {
                                    return <tr key={vehicle.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3.5"><p className="font-bold text-slate-800">{vehicle.registration_number}</p><p className="text-xs text-slate-400">{vehicle.vehicle_type || "Vehicle"}</p></td>
                                        <td className="px-4 py-3.5"><p className="font-bold text-slate-800">{vehicle.name || "Unnamed Vehicle"}</p><p className="text-xs text-slate-400">{vehicle.registration_number || "—"}</p></td>
                                        <td className="px-4 py-3.5"><p className="text-slate-700">{vehicle.chassis_number || "—"}</p><p className="text-xs text-slate-400">{vehicle.engine_number || "—"}</p></td>
                                        <td className="px-4 py-3.5"><p className="text-slate-700">{vehicle.fuel_type || "—"}</p><p className="text-xs text-slate-400">{vehicle.manufacture_year || "Year not set"}</p></td>
                                        <td className="px-4 py-3.5 text-slate-600">{formatDate(vehicle.fitness_expiry_date)}</td>
                                        <td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClass(vehicle.status)}`}>{vehicle.status}</span></td>
                                        <td className="px-4 py-3.5"><div className="flex justify-end gap-2"><button type="button" onClick={() => openEditModal(vehicle)} className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100" title="Edit"><Edit size={16} /></button><button type="button" onClick={() => deleteVehicle(vehicle)} className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100" title="Delete"><Trash2 size={16} /></button></div></td>
                                    </tr>;
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {modalOpen ? <AssetModal title={editId !== null ? "Update Vehicle" : "Add Vehicle"} subtitle="Maintain the vehicles that can receive asset assignments." icon={CarFront} onClose={closeModal} maxWidth="max-w-4xl" footer={<><button type="button" onClick={closeModal} disabled={saving} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button type="submit" form="vehicle-form" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50">{saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}{editId !== null ? "Update Vehicle" : "Save Vehicle"}</button></>}>
                <form id="vehicle-form" onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div><label className={labelClass}>Name <span className="text-rose-500">*</span></label><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} placeholder="" /></div>
                    <div><label className={labelClass}>Registration Number</label><input value={form.registration_number} onChange={(event) => setForm({ ...form, registration_number: event.target.value })} className={inputClass} placeholder="e.g. DHAKA-METRO-GA-11-1234" /></div>
                    <div><label className={labelClass}>Vehicle Type</label><input value={form.vehicle_type} onChange={(event) => setForm({ ...form, vehicle_type: event.target.value })} className={inputClass} placeholder="Car, Bus, Motorcycle" /></div>
                    <div><label className={labelClass}>Manufacture Year</label><input type="number" min="1900" max="2100" value={form.manufacture_year} onChange={(event) => setForm({ ...form, manufacture_year: event.target.value })} className={inputClass} placeholder="2024" /></div>
                    <div><label className={labelClass}>Chassis Number</label><input value={form.chassis_number} onChange={(event) => setForm({ ...form, chassis_number: event.target.value })} className={inputClass} /></div>
                    <div><label className={labelClass}>Engine Number</label><input value={form.engine_number} onChange={(event) => setForm({ ...form, engine_number: event.target.value })} className={inputClass} /></div>
                    <div><label className={labelClass}>Fuel Type</label><select value={form.fuel_type} onChange={(event) => setForm({ ...form, fuel_type: event.target.value })} className={inputClass}><option value="">Select fuel type</option><option value="Petrol">Petrol</option><option value="Diesel">Diesel</option><option value="CNG">CNG</option><option value="Octane">Octane</option><option value="LPG">LPG</option><option value="Electric">Electric</option><option value="Hybrid">Hybrid</option></select></div>
                    <div><label className={labelClass}>Fitness Expiry Date</label><input type="date" value={form.fitness_expiry_date} onChange={(event) => setForm({ ...form, fitness_expiry_date: event.target.value })} className={inputClass} /></div>
                    <div><label className={labelClass}>Tax Token Expiry Date</label><input type="date" value={form.tax_token_expiry_date} onChange={(event) => setForm({ ...form, tax_token_expiry_date: event.target.value })} className={inputClass} /></div>
                    <div><label className={labelClass}>Insurance Expiry Date</label><input type="date" value={form.insurance_expiry_date} onChange={(event) => setForm({ ...form, insurance_expiry_date: event.target.value })} className={inputClass} /></div>
                    <div><label className={labelClass}>Status</label><select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as RecordStatus })} className={inputClass}><option value="Active">Active</option><option value="Inactive">Inactive</option></select></div>
                    <div className="sm:col-span-2 lg:col-span-3"><label className={labelClass}>Remarks</label><textarea rows={2} value={form.remarks} onChange={(event) => setForm({ ...form, remarks: event.target.value })} className={`${inputClass} resize-none`} /></div>
                </form>
            </AssetModal> : null}
        </AssetPageLayout>
    );
}
