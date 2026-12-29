import { useEffect, useMemo, useState } from "react";
import {
    Check,
    ChevronDown,
    ClipboardList,
    Plus,
    RefreshCw,
    Search,
    X,
} from "lucide-react";
import api from "../../../services/api";
import AssetPageLayout from "../components/AssetPageLayout";
import AssetModal from "../components/AssetModal";
import {
    extractArray,
    formatDate,
    getErrorMessage,
    labelClass,
    statusClass,
    todayISO,
} from "../helpers";
import type { Asset, AssetAssignment } from "../types";

const fieldInputClass =
    "w-full rounded-lg border-[1.5px] border-slate-400 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-500 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100";

type Option = {
    value: string;
    label: string;
    keywords?: string;
};

type SearchableSelectProps = {
    value: string;
    options: Option[];
    onChange: (value: string) => void;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
};

function SearchableSelect({
    value,
    options,
    onChange,
    placeholder = "Select an option",
    required = false,
    disabled = false,
}: SearchableSelectProps) {
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);

    const selectedOption = options.find(
        (option) => option.value === value
    );

    useEffect(() => {
        if (selectedOption) {
            setSearch(selectedOption.label);
        } else if (!value) {
            setSearch((current) => {
                const previousSelected = options.some(
                    (option) => option.label === current
                );

                return previousSelected ? "" : current;
            });
        }
    }, [value, selectedOption?.label]);

    const filteredOptions = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword || selectedOption?.label === search) {
            return options;
        }

        return options.filter((option) =>
            `${option.label} ${option.keywords || ""}`
                .toLowerCase()
                .includes(keyword)
        );
    }, [options, search, selectedOption]);

    const selectOption = (option: Option) => {
        onChange(option.value);
        setSearch(option.label);
        setOpen(false);
    };

    return (
        <div className="relative">
            <div
                className={`flex min-h-[40px] items-center rounded-lg border-[1.5px] bg-white transition-all ${
                    open
                        ? "border-indigo-600 ring-2 ring-indigo-100"
                        : "border-slate-400 hover:border-slate-600"
                } ${disabled ? "cursor-not-allowed bg-slate-100 opacity-60" : ""}`}
            >
                <input
                    type="text"
                    required={required && !value}
                    disabled={disabled}
                    autoComplete="off"
                    value={search}
                    placeholder={placeholder}
                    onFocus={() => !disabled && setOpen(true)}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        onChange("");
                        setOpen(true);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Escape") {
                            setOpen(false);
                        }

                        if (
                            e.key === "Enter" &&
                            open &&
                            filteredOptions.length
                        ) {
                            e.preventDefault();
                            selectOption(filteredOptions[0]);
                        }
                    }}
                    className="w-full min-w-0 rounded-lg bg-transparent px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
                />

                {value ? (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                            onChange("");
                            setSearch("");
                            setOpen(true);
                        }}
                        className="mr-1 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Clear selection"
                    >
                        <X size={14} />
                    </button>
                ) : (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => setOpen(!open)}
                        className="flex shrink-0 items-center px-3 text-slate-400"
                        aria-label="Toggle options"
                    >
                        <ChevronDown
                            size={16}
                            className={
                                open
                                    ? "rotate-180 transition-transform"
                                    : "transition-transform"
                            }
                        />
                    </button>
                )}
            </div>

            {open && !disabled && (
                <>
                    <button
                        type="button"
                        aria-label="Close options"
                        className="fixed inset-0 z-20 cursor-default"
                        onClick={() => setOpen(false)}
                    />

                    <div className="absolute left-0 top-full z-30 mt-2 max-h-64 w-full overflow-hidden rounded-lg border-[1.5px] border-slate-300 bg-white shadow-xl">
                        <div className="max-h-64 overflow-y-auto p-1.5">
                            {filteredOptions.length ? (
                                filteredOptions.map((option) => {
                                    const selected =
                                        value === option.value;

                                    return (
                                        <button
                                            type="button"
                                            key={option.value}
                                            onClick={() =>
                                                selectOption(option)
                                            }
                                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                                                selected
                                                    ? "bg-indigo-50 font-semibold text-indigo-700"
                                                    : "text-slate-700 hover:bg-slate-50"
                                            }`}
                                        >
                                            <span className="min-w-0 truncate">
                                                {option.label}
                                            </span>

                                            {selected && (
                                                <Check
                                                    size={16}
                                                    className="shrink-0 text-indigo-600"
                                                />
                                            )}
                                        </button>
                                    );
                                })
                            ) : (
                                <div className="px-3 py-8 text-center text-sm text-slate-400">
                                    <Search
                                        size={20}
                                        className="mx-auto mb-2 opacity-50"
                                    />
                                    No matching options found.
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

const assignmentTypes = [
    "Employee Assignment",
    // "Department Assignment",
    "Asset To Asset Assignment",
    // "Project Assignment",
];

const initial = {
    asset_id: "",
    assignment_type: "Employee Assignment",
    employee_id: "",
    department_id: "",
    assigned_to_asset_id: "",
    project_id: "",
    component_position_id: "",
    assigned_date: todayISO(),
    expected_return_date: "",
    assignment_remarks: "",
};

type ComponentPosition = {
    id: number;
    code: string;
    name: string;
    category_id?: number | null;
    sub_category_id?: number | null;
    group_id?: number | null;
    asset_id?: number | null;
};

type AssetFilter = {
    category_id: string;
    sub_category_id: string;
};

const emptyFilter: AssetFilter = {
    category_id: "",
    sub_category_id: "",
};

type Employee = {
    id: number;
    name?: string;
    full_name?: string;
    employee_name?: string;
    first_name?: string;
    last_name?: string;
    employee_code?: string;
    code?: string;
    email?: string;
    designation?: string;
};

export default function AssetAssignmentsPage() {
    const [rows, setRows] = useState<AssetAssignment[]>([]);
    const [assets, setAssets] = useState<Asset[]>([]);
    const [targetAssets, setTargetAssets] = useState<Asset[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);

    const [categories, setCategories] = useState<any[]>([]);
    const [subCategories, setSubCategories] = useState<any[]>([]);
    const [componentPositions, setComponentPositions] = useState<ComponentPosition[]>([]);

    const [assetFilter, setAssetFilter] = useState<AssetFilter>({
        ...emptyFilter,
    });

    const [targetFilter, setTargetFilter] = useState<AssetFilter>({
        ...emptyFilter,
    });

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [assetsLoading, setAssetsLoading] = useState(false);
    const [employeesLoading, setEmployeesLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [open, setOpen] = useState(false);

    const [form, setForm] = useState({ ...initial });

    const isEmployee =
        form.assignment_type === "Employee Assignment";

    const isDepartment =
        form.assignment_type === "Department Assignment";

    const isAssetToAsset =
        form.assignment_type === "Asset To Asset Assignment";

    const isProject =
        form.assignment_type === "Project Assignment";

    const selectedTargetAsset = targetAssets.find(
        (asset) => asset.id === Number(form.assigned_to_asset_id)
    );

    const availableComponentPositions = useMemo(() => {
        const categoryId = targetFilter.category_id
            ? Number(targetFilter.category_id)
            : selectedTargetAsset?.category_id ?? null;

        const subCategoryId = targetFilter.sub_category_id
            ? Number(targetFilter.sub_category_id)
            : selectedTargetAsset?.sub_category_id ?? null;

        const targetGroupId = selectedTargetAsset?.group_id ?? null;
        const targetAssetId = selectedTargetAsset?.id ?? null;

        const hasFilter = Boolean(
            targetAssetId || categoryId || subCategoryId
        );

        if (!hasFilter) {
            return componentPositions;
        }

        return componentPositions.filter((position) => {
            const positionAssetId = position.asset_id ?? null;
            const positionCategoryId = position.category_id ?? null;
            const positionSubCategoryId = position.sub_category_id ?? null;
            const positionGroupId = position.group_id ?? null;

            const subCategory = subCategories.find(
                (item) => Number(item.id) === Number(positionSubCategoryId)
            );

            const positionParentCategoryId =
                positionCategoryId ??
                (subCategory?.asset_category_id
                    ? Number(subCategory.asset_category_id)
                    : null);

            const isGlobal =
                !positionAssetId &&
                !positionCategoryId &&
                !positionSubCategoryId &&
                !positionGroupId;

            if (isGlobal) {
                return true;
            }

            if (targetAssetId && positionAssetId) {
                return positionAssetId === targetAssetId;
            }

            if (positionAssetId) {
                return false;
            }

            if (targetAssetId) {
                const categoryMatches =
                    !positionParentCategoryId ||
                    positionParentCategoryId === selectedTargetAsset?.category_id;

                const subCategoryMatches =
                    !positionSubCategoryId ||
                    positionSubCategoryId === selectedTargetAsset?.sub_category_id;

                const groupMatches =
                    !positionGroupId ||
                    positionGroupId === targetGroupId;

                return (
                    categoryMatches &&
                    subCategoryMatches &&
                    groupMatches
                );
            }

            const categoryMatches =
                !categoryId ||
                !positionParentCategoryId ||
                positionParentCategoryId === categoryId;

            const subCategoryMatches =
                !subCategoryId ||
                !positionSubCategoryId ||
                positionSubCategoryId === subCategoryId;

            return categoryMatches && subCategoryMatches;
        });
    }, [
        componentPositions,
        subCategories,
        targetFilter.category_id,
        targetFilter.sub_category_id,
        selectedTargetAsset?.id,
        selectedTargetAsset?.category_id,
        selectedTargetAsset?.sub_category_id,
        selectedTargetAsset?.group_id,
    ]);

    const componentPositionOptions: Option[] = availableComponentPositions.map(
        (position) => ({
            value: String(position.id),
            label: `${position.code} - ${position.name}`,
            keywords: `${position.code} ${position.name}`,
        })
    );

    const loadConfigurations = async () => {
        try {
            const [categoryResponse, subCategoryResponse, componentPositionResponse] =
                await Promise.all([
                    api.get("/asset-management/asset-categories", {
                        params: { per_page: 500 },
                    }),
                    api.get("/asset-management/asset-sub-categories", {
                        params: { per_page: 1000 },
                    }),
                    api.get("/asset-management/component-positions", {
                        params: { per_page: 1000 },
                    }),
                ]);

            setCategories(
                extractArray<any>(categoryResponse.data)
            );

            setSubCategories(
                extractArray<any>(subCategoryResponse.data)
            );

            setComponentPositions(
                extractArray<ComponentPosition>(componentPositionResponse.data)
            );
        } catch (error) {
            console.error(
                "Unable to load asset configurations:",
                error
            );
        }
    };

    const loadEmployees = async () => {
        setEmployeesLoading(true);

        try {
            const response = await api.get("/hrm/employees", {
                params: {
                    page: 1,
                    per_page: 500,
                },
            });

            setEmployees(
                extractArray<Employee>(response.data)
            );
        } catch (error) {
            console.error("Unable to load employees:", error);
            setEmployees([]);
        } finally {
            setEmployeesLoading(false);
        }
    };

    const loadAssignments = async () => {
        setLoading(true);

        try {
            const response = await api.get(
                "/asset-management/asset-assignments",
                {
                    params: {
                        per_page: 300,
                        ...(search ? { search } : {}),
                    },
                }
            );

            setRows(
                extractArray<AssetAssignment>(response.data)
            );
        } catch (error) {
            console.error(error);
            setRows([]);
        } finally {
            setLoading(false);
        }
    };

    const loadAssets = async () => {
        setAssetsLoading(true);

        try {
            const assetParams = {
                per_page: 500,
                status: "Available",
                ...(assetFilter.category_id
                    ? { category_id: assetFilter.category_id }
                    : {}),
                ...(assetFilter.sub_category_id
                    ? {
                          sub_category_id:
                              assetFilter.sub_category_id,
                      }
                    : {}),
            };

            const targetParams = {
                per_page: 500,
                ...(targetFilter.category_id
                    ? { category_id: targetFilter.category_id }
                    : {}),
                ...(targetFilter.sub_category_id
                    ? {
                          sub_category_id:
                              targetFilter.sub_category_id,
                      }
                    : {}),
            };

            const [assetResponse, targetResponse] =
                await Promise.all([
                    api.get("/asset-management/assets", {
                        params: assetParams,
                    }),
                    api.get("/asset-management/assets", {
                        params: targetParams,
                    }),
                ]);

            setAssets(
                extractArray<Asset>(assetResponse.data)
            );

            setTargetAssets(
                extractArray<Asset>(targetResponse.data).filter(
                    (asset) =>
                        asset.status !== "Disposed" &&
                        asset.id !== Number(form.asset_id)
                )
            );
        } catch (error) {
            console.error(error);
            setAssets([]);
            setTargetAssets([]);
        } finally {
            setAssetsLoading(false);
        }
    };

    useEffect(() => {
        loadConfigurations();
        loadEmployees();
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(
            loadAssignments,
            300
        );

        return () => window.clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const timer = window.setTimeout(loadAssets, 200);

        return () => window.clearTimeout(timer);
    }, [
        assetFilter.category_id,
        assetFilter.sub_category_id,
        targetFilter.category_id,
        targetFilter.sub_category_id,
        form.asset_id,
    ]);

    const getCategoryOptions = (): Option[] =>
        categories.map((category) => ({
            value: String(category.id),
            label: category.name,
            keywords: category.code || "",
        }));

    const getSubCategoryOptions = (
        categoryId: string
    ): Option[] =>
        subCategories
            .filter(
                (item) =>
                    !categoryId ||
                    String(item.asset_category_id) === categoryId
            )
            .map((item) => ({
                value: String(item.id),
                label: item.name,
                keywords: item.code || "",
            }));

    const getEmployeeOptions = (): Option[] =>
        employees.map((employee) => {
            const employeeName =
                employee.name ||
                employee.full_name ||
                employee.employee_name ||
                `${employee.first_name || ""} ${
                    employee.last_name || ""
                }`.trim();

            return {
                value: String(employee.id),
                label:
                    employeeName ||
                    `Employee #${employee.id}`,
                keywords: [
                    employee.employee_code,
                    employee.code,
                    employee.email,
                    employee.designation,
                    employee.id,
                ]
                    .filter(Boolean)
                    .join(" "),
            };
        });

    const getAssetOptions = (
        items: Asset[],
        excludeId?: number
    ): Option[] =>
        items
            .filter((asset) => asset.id !== excludeId)
            .map((asset) => ({
                value: String(asset.id),
                label: `${asset.code} - ${asset.name}`,
                keywords: `${asset.code} ${asset.name} ${asset.status}`,
            }));

    const updateAssetFilter = (
        type: "asset" | "target",
        field: keyof AssetFilter,
        value: string
    ) => {
        const setter =
            type === "asset"
                ? setAssetFilter
                : setTargetFilter;

        setter((previous) => ({
            ...previous,
            [field]: value,
            ...(field === "category_id"
                ? { sub_category_id: "" }
                : {}),
        }));

        if (type === "asset") {
            setForm((previous) => ({
                ...previous,
                asset_id: "",
                assigned_to_asset_id: "",
            }));
        } else {
            setForm((previous) => ({
                ...previous,
                assigned_to_asset_id: "",
                component_position_id: "",
            }));
        }
    };

    const changeType = (value: string) => {
        setForm((previous) => ({
            ...previous,
            assignment_type: value,
            employee_id: "",
            department_id: "",
            assigned_to_asset_id: "",
            project_id: "",
            component_position_id: ""
        }));
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();

        setSaving(true);

        try {
            await api.post(
                "/asset-management/asset-assignments",
                {
                    asset_id: Number(form.asset_id),
                    assignment_type: form.assignment_type,

                    employee_id:
                        isEmployee && form.employee_id
                            ? Number(form.employee_id)
                            : null,

                    department_id:
                        isDepartment && form.department_id
                            ? Number(form.department_id)
                            : null,

                    assigned_to_asset_id:
                        isAssetToAsset &&
                        form.assigned_to_asset_id
                            ? Number(form.assigned_to_asset_id)
                            : null,

                    project_id:
                        isProject && form.project_id
                            ? Number(form.project_id)
                            : null,

                    component_position_id:
                        isAssetToAsset && form.component_position_id
                            ? Number(form.component_position_id)
                            : null,
                    component_position: null,

                    assigned_date: form.assigned_date,

                    expected_return_date:
                        form.expected_return_date || null,

                    assignment_remarks:
                        form.assignment_remarks || null,
                }
            );

            setOpen(false);
            setForm({ ...initial });
            setAssetFilter({ ...emptyFilter });
            setTargetFilter({ ...emptyFilter });

            await Promise.all([
                loadAssignments(),
                loadAssets(),
            ]);
        } catch (error) {
            alert(
                getErrorMessage(
                    error,
                    "Unable to assign asset."
                )
            );
        } finally {
            setSaving(false);
        }
    };

    const getComponentPositionLabel = (row: any): string => {
        const position =
            row.component_position || row.componentPosition;

        if (typeof position === "string") {
            return position || "—";
        }

        if (position && typeof position === "object") {
            return [position.code, position.name]
                .filter(Boolean)
                .join(" - ") || "—";
        }

        return "—";
    };

    const getAssignedTo = (row: any) => {
        if (row.assignment_type === "Employee Assignment") {
            return (
                row.employee?.name ||
                row.employee?.full_name ||
                `Employee ID: ${row.employee_id || "—"}`
            );
        }

        if (row.assignment_type === "Department Assignment") {
            return `Department ID: ${
                row.department_id || "—"
            }`;
        }

        if (
            row.assignment_type ===
            "Asset To Asset Assignment"
        ) {
            return (
                row.assigned_to_asset?.name ||
                `Asset ID: ${row.assigned_to_asset_id || "—"}`
            );
        }

        if (row.assignment_type === "Project Assignment") {
            return `Project ID: ${row.project_id || "—"}`;
        }

        return "—";
    };

    const renderAssetSelector = (
        type: "asset" | "target",
        filter: AssetFilter
    ) => {
        const isTarget = type === "target";

        const selectedValue = isTarget
            ? form.assigned_to_asset_id
            : form.asset_id;

        const availableAssets = isTarget
            ? targetAssets
            : assets;

        return (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Category
                    </label>

                    <SearchableSelect
                        value={filter.category_id}
                        options={getCategoryOptions()}
                        placeholder="All categories"
                        onChange={(value) =>
                            updateAssetFilter(
                                type,
                                "category_id",
                                value
                            )
                        }
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Sub Category
                    </label>

                    <SearchableSelect
                        value={filter.sub_category_id}
                        options={getSubCategoryOptions(
                            filter.category_id
                        )}
                        placeholder={
                            filter.category_id
                                ? "All sub categories"
                                : "Select category first"
                        }
                        disabled={!filter.category_id}
                        onChange={(value) =>
                            updateAssetFilter(
                                type,
                                "sub_category_id",
                                value
                            )
                        }
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                        {isTarget
                            ? "Target Asset *"
                            : "Asset to Assign *"}
                    </label>

                    <SearchableSelect
                        value={selectedValue}
                        options={getAssetOptions(
                            availableAssets,
                            isTarget
                                ? Number(form.asset_id)
                                : undefined
                        )}
                        placeholder={
                            assetsLoading
                                ? "Loading assets..."
                                : isTarget
                                  ? "Search target asset"
                                  : "Search available asset"
                        }
                        required
                        disabled={assetsLoading}
                        onChange={(value) =>
                            setForm((previous) => ({
                                ...previous,
                                ...(isTarget
                                    ? {
                                          assigned_to_asset_id: value,
                                          component_position_id: "",
                                      }
                                    : {
                                          asset_id: value,
                                          assigned_to_asset_id: "",
                                          component_position_id: "",
                                      }),
                            }))
                        }
                    />
                </div>

                <div className="flex min-h-4 items-center justify-between gap-2 sm:col-span-3">
                    <p className="text-[11px] text-slate-500">
                        {
                            availableAssets.filter(
                                (asset) =>
                                    !isTarget ||
                                    asset.id !==
                                        Number(form.asset_id)
                            ).length
                        }{" "}
                        {isTarget ? "target" : "available"} asset(s)
                        found
                    </p>

                    {(filter.category_id ||
                        filter.sub_category_id) && (
                        <button
                            type="button"
                            onClick={() => {
                                const setter = isTarget
                                    ? setTargetFilter
                                    : setAssetFilter;

                                setter({ ...emptyFilter });

                                setForm((previous) => ({
                                    ...previous,
                                    ...(isTarget
                                        ? {
                                              assigned_to_asset_id: "",
                                              component_position_id: "",
                                          }
                                        : {
                                              asset_id: "",
                                              assigned_to_asset_id: "",
                                              component_position_id: "",
                                          }),
                                }));
                            }}
                            className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <AssetPageLayout
            title="Asset Assignment"
            subtitle="Assign assets to employees, departments, other assets or projects"
            icon={ClipboardList}
            action={
                <button
                    onClick={() => {
                        setForm({ ...initial });
                        setAssetFilter({ ...emptyFilter });
                        setTargetFilter({ ...emptyFilter });
                        setOpen(true);
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
                >
                    <Plus size={18} />
                    Assign Asset
                </button>
            }
        >
            <section className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-black text-slate-800">
                            Assignment History
                        </h2>

                        <p className="text-xs text-slate-500">
                            {rows.length} assignment(s)
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <div className="relative flex-1 sm:flex-none">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                className={`${fieldInputClass} pl-9`}
                                placeholder="Search assignment / asset..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                            />
                        </div>

                        <button
                            onClick={() =>
                                Promise.all([
                                    loadAssignments(),
                                    loadAssets(),
                                ])
                            }
                            className="rounded-xl border border-slate-300 px-3 text-slate-600 transition hover:bg-slate-50"
                        >
                            <RefreshCw size={16} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-slate-500">
                        Loading...
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    {[
                                        "Assignment",
                                        "Asset",
                                        "Assignment Type",
                                        "Assigned To",
                                        "Position",
                                        "Assigned Date",
                                        "Expected Return",
                                        "Status",
                                    ].map((item) => (
                                        <th
                                            key={item}
                                            className="px-4 py-3"
                                        >
                                            {item}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {rows.map((item) => {
                                    const row = item as any;

                                    return (
                                        <tr
                                            key={row.id}
                                            className="transition hover:bg-slate-50/70"
                                        >
                                            <td className="px-4 py-3 font-mono font-bold text-indigo-600">
                                                {row.code}
                                            </td>

                                            <td className="px-4 py-3">
                                                <b className="text-slate-800">
                                                    {row.asset?.name ||
                                                        `Asset #${row.asset_id}`}
                                                </b>

                                                <div className="text-xs text-slate-400">
                                                    {row.asset?.code}
                                                </div>
                                            </td>

                                            <td className="px-4 py-3">
                                                {row.assignment_type}
                                            </td>

                                            <td className="px-4 py-3">
                                                {getAssignedTo(row)}
                                            </td>

                                            <td className="px-4 py-3">
                                                {getComponentPositionLabel(row)}
                                            </td>

                                            <td className="px-4 py-3">
                                                {formatDate(
                                                    row.assigned_date
                                                )}
                                            </td>

                                            <td className="px-4 py-3">
                                                {formatDate(
                                                    row.expected_return_date
                                                )}
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-2 py-1 text-xs font-bold ${statusClass(
                                                        row.status
                                                    )}`}
                                                >
                                                    {row.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}

                                {!rows.length && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="p-10 text-center text-slate-500"
                                        >
                                            No assignment found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {open && (
                <AssetModal
                    title="Assign Asset"
                    subtitle="Select an assignment type and provide the required information."
                    icon={ClipboardList}
                    onClose={() =>
                        !saving && setOpen(false)
                    }
                    maxWidth="max-w-6xl"
                    footer={
                        <>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                disabled={saving}
                                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                form="assignment-form"
                                type="submit"
                                disabled={saving || assetsLoading}
                                className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving
                                    ? "Saving..."
                                    : "Confirm Assignment"}
                            </button>
                        </>
                    }
                >
                    <form
                        id="assignment-form"
                        onSubmit={submit}
                        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                    >
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-3 sm:col-span-2">
                            <div className="mb-2">
                                <h3 className="text-sm font-bold text-slate-800">
                                    Asset to Assign
                                </h3>

                                <p className="mt-0.5 text-[11px] text-slate-500">
                                    Choose a category, sub category, then
                                    select the available asset.
                                </p>
                            </div>

                            {renderAssetSelector(
                                "asset",
                                assetFilter
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>
                                Assignment Type *
                            </label>

                            <SearchableSelect
                                value={form.assignment_type}
                                options={assignmentTypes.map(
                                    (type) => ({
                                        value: type,
                                        label: type,
                                    })
                                )}
                                required
                                onChange={changeType}
                            />
                        </div>

                        {isEmployee && (
                            <div>
                                <label className={labelClass}>
                                    Employee *
                                </label>

                                <SearchableSelect
                                    value={form.employee_id}
                                    options={getEmployeeOptions()}
                                    placeholder={
                                        employeesLoading
                                            ? "Loading employees..."
                                            : "Search employee by name or code"
                                    }
                                    required
                                    disabled={employeesLoading}
                                    onChange={(value) =>
                                        setForm((previous) => ({
                                            ...previous,
                                            employee_id: value,
                                        }))
                                    }
                                />

                                <p className="mt-1 text-xs text-slate-500">
                                    {employees.length} employee(s) loaded
                                </p>
                            </div>
                        )}

                        {isDepartment && (
                            <div>
                                <label className={labelClass}>
                                    Department ID *
                                </label>

                                <input
                                    required
                                    type="number"
                                    min="1"
                                    className={fieldInputClass}
                                    value={form.department_id}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            department_id:
                                                e.target.value,
                                        })
                                    }
                                    placeholder="Enter department ID"
                                />
                            </div>
                        )}

                        {isAssetToAsset && (
                            <>
                                <div className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-3 sm:col-span-2">
                                    <div className="mb-2">
                                        <h3 className="text-sm font-bold text-slate-800">
                                            Target Asset
                                        </h3>

                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                            Choose the asset that will
                                            receive the asset being assigned.
                                        </p>
                                    </div>

                                    {renderAssetSelector(
                                        "target",
                                        targetFilter
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Component Position
                                    </label>

                                    <SearchableSelect
                                        value={form.component_position_id}
                                        options={componentPositionOptions}
                                        placeholder={
                                            componentPositionOptions.length
                                                ? "Select component position"
                                                : "No matching component position"
                                        }
                                        disabled={!componentPositionOptions.length}
                                        onChange={(value) =>
                                            setForm((previous) => ({
                                                ...previous,
                                                component_position_id: value,
                                            }))
                                        }
                                    />

                                    <p className="mt-1 text-[11px] text-slate-500">
                                        {componentPositionOptions.length} matching component position(s)
                                    </p>
                                </div>
                            </>
                        )}

                        {isProject && (
                            <div>
                                <label className={labelClass}>
                                    Project ID *
                                </label>

                                <input
                                    required
                                    type="number"
                                    min="1"
                                    className={fieldInputClass}
                                    value={form.project_id}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            project_id: e.target.value,
                                        })
                                    }
                                    placeholder="Enter project ID"
                                />
                            </div>
                        )}

                        <div>
                            <label className={labelClass}>
                                Assigned Date *
                            </label>

                            <input
                                required
                                type="date"
                                className={fieldInputClass}
                                value={form.assigned_date}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        assigned_date: e.target.value,
                                    })
                                }
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Expected Return
                            </label>

                            <input
                                type="date"
                                min={form.assigned_date}
                                className={fieldInputClass}
                                value={form.expected_return_date}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        expected_return_date:
                                            e.target.value,
                                    })
                                }
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className={labelClass}>
                                Assignment Remarks
                            </label>

                            <textarea
                                rows={3}
                                className={fieldInputClass}
                                value={form.assignment_remarks}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        assignment_remarks:
                                            e.target.value,
                                    })
                                }
                                placeholder="Enter assignment remarks..."
                            />
                        </div>
                    </form>
                </AssetModal>
            )}
        </AssetPageLayout>
    );
}