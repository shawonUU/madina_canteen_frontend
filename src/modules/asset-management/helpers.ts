// import type { Employee } from "./types";

export const extractArray = <T,>(value: any): T[] => {
    let current = value;

    for (let index = 0; index < 5; index += 1) {
        if (Array.isArray(current)) {
            return current as T[];
        }

        if (current && typeof current === "object" && "data" in current) {
            current = current.data;
            continue;
        }

        break;
    }

    return [];
};

export const extractObject = <T,>(value: any): T => {
    let current = value;

    for (let index = 0; index < 4; index += 1) {
        if (!current || typeof current !== "object" || Array.isArray(current)) {
            break;
        }

        if (!("data" in current)) {
            break;
        }

        current = current.data;
    }

    return current as T;
};

export const getErrorMessage = (error: any, fallback: string) => {
    const response = error?.response?.data;

    if (typeof response?.message === "string") {
        return response.message;
    }

    if (response?.errors && typeof response.errors === "object") {
        const firstError = Object.values(response.errors)[0] as any;

        if (Array.isArray(firstError) && firstError.length > 0) {
            return String(firstError[0]);
        }

        if (typeof firstError === "string") {
            return firstError;
        }
    }

    return fallback;
};

export const formatDate = (value?: string | null) => {
    if (!value) return "—";

    const date = new Date(`${value.substring(0, 10)}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export const todayISO = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// export const getEmployeeName = (employee?: Employee | null, employeeId?: number) => {
//     if (!employee) return employeeId ? `Employee #${employeeId}` : "—";

//     if (employee.name) return employee.name;
//     if (employee.employee_name) return employee.employee_name;

//     const fullName = [employee.first_name, employee.last_name]
//         .filter(Boolean)
//         .join(" ");

//     return fullName || `Employee #${employee.id}`;
// };

// export const getEmployeeCode = (employee?: Employee | null, employeeId?: number) => {
//     return employee?.employee_code || (employeeId ? `ID: ${employeeId}` : "—");
// };

export const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

export const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500";

export const statusClass = (status: string) => {
    switch (status) {
        case "Available":
        case "Active":
        case "Returned":
        case "Good":
            return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100";
        case "Assigned":
            return "bg-blue-50 text-blue-700 ring-1 ring-blue-100";
        case "Maintenance":
        case "Needs Repair":
            return "bg-amber-50 text-amber-700 ring-1 ring-amber-100";
        case "Damaged":
        case "Disposed":
        case "Inactive":
        case "Cancelled":
            return "bg-rose-50 text-rose-700 ring-1 ring-rose-100";
        default:
            return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
    }
};

export const employeeOptionsFromResponse = <T,>(response: any): T[] => {
    const rows = extractArray<T>(response);
    return rows;
};
