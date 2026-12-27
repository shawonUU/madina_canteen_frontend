export type RecordStatus = "Active" | "Inactive";
export type AssetStatus = "Available" | "Assigned" | "Damaged" | "Maintenance" | "Disposed";
export type AssignmentStatus = "Assigned" | "Returned" | "Cancelled";
export type ReturnCondition = "Good" | "Damaged" | "Needs Repair";
export type VehiclePosition = "Front-Left" | "Front-Right" | "Rear-Left" | "Rear-Right";

export interface AssignmentType {
    id: number | null;
    name: string | null;
    target_type: "Employee Assignment" | "Department Assignment" | "Asset To Asset Assignment" | "Project Assignment";
    fields?: Array<{key:string;label:string;type:string;required:boolean;options?:string[]}>;
}

export interface AssetAssignment {
    id: number;
    code: string;
    asset_id: number;
    asset?: Asset; 
    vehicle_id?: number | null;
    assignment_type?: AssignmentType | null;
    assigned_to_type?: string;
    assigned_to_id?: number | null;
    assigned_to_name?: string;
    field_values?: Record<string, any>;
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
    assigned_to?: {type:string;id?:number|null;name?:string|null};
    field_values?: Record<string,any>;
    details?: Record<string, any>;
}


export interface AssetCategory {
    id: number;
    code: string;
    name: string;
    description?: string | null;
    is_active: boolean;
}

export interface AssetSubCategory {
    id: number;
    asset_category_id: number;
    code: string;
    name: string;
    category?: AssetCategory | null;
    description?: string | null;
    is_active: boolean;
}

export interface AssetGroup {
    id: number;
    asset_sub_category_id: number;
    subCategory?: AssetSubCategory | null;
    code: string;
    name: string;
    description?: string | null;
    is_active: boolean;
}

export interface Asset {
    id: number;
    code: string;
    name: string;
    slug: string;
    category_id: number | null;
    sub_category_id: number | null;
    group_id: number | null;
    brand?: string | null;
    model?: string | null;
    serial_number?: string | null;
    purchase_date: string;
    purchase_price: number | string;
    supplier_name?: string | null;
    invoice_number?: string | null;
    warranty_expiry_date?: string | null;
    image?: string | null;
    description?: string | null;
    remarks?: string | null;
    public_token?: string | null;
    status: "Available" | "Assigned" | "Damaged" | "Maintenance" | "Disposed";
    category?: AssetCategory | null;
    sub_category?: AssetSubCategory | null;
    group?: AssetGroup | null;
}
