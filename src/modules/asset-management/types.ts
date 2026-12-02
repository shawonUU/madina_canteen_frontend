export type RecordStatus = "Active" | "Inactive";
export type AssetStatus = "Available" | "Assigned" | "Damaged" | "Maintenance" | "Disposed";
export type AssignmentStatus = "Assigned" | "Returned" | "Cancelled";
export type ReturnCondition = "Good" | "Damaged" | "Needs Repair";
export type VehiclePosition = "Front-Left" | "Front-Right" | "Rear-Left" | "Rear-Right";

export interface Asset {
    id: number;
    code: string;
    public_token?: string | null;
    public_url?: string | null;
    name: string;
    brand?: string | null;
    model?: string | null;
    serial_number?: string | null;
    purchase_date: string;
    purchase_price: string | number;
    supplier_name?: string | null;
    invoice_number?: string | null;
    warranty_expiry_date?: string | null;
    image?: string | null;
    description?: string | null;
    remarks?: string | null;
    status: AssetStatus;
    created_at?: string;
    updated_at?: string;
}

export interface VehicleList {
    id: number;
    name: string;
    registration_number?: string | null;
    vehicle_type?: string | null;
    chassis_number?: string | null;
    engine_number?: string | null;
    manufacture_year?: number | null;
    fuel_type?: string | null;
    fitness_expiry_date?: string | null;
    tax_token_expiry_date?: string | null;
    insurance_expiry_date?: string | null;
    remarks?: string | null;
    status: RecordStatus;
}

export interface AssetAssignment {
    id: number;
    code: string;
    asset_id: number;
    asset?: Asset;
    vehicle_id: number;
    vehicle?: VehicleList;
    assigned_date: string;
    expected_return_date?: string | null;
    returned_date?: string | null;
    status: AssignmentStatus;
    position?: VehiclePosition | null;
    assignment_remarks?: string | null;
    return_condition?: ReturnCondition | null;
    return_remarks?: string | null;
}

export interface AssetHistoryEvent {
    id: string;
    event_type: "purchased" | "assigned" | "returned";
    event_title: string;
    event_date: string;
    description?: string | null;
    vehicle?: VehicleList | null;
    details?: Record<string, any>;
}
