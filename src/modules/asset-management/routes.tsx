import ProtectedRoute from "../../app/router/ProtectedRoute";
import VehicleLists from "../asset-management/pages/VehicleLists";
import Assets from "../asset-management/pages/Assets";
import AssetAssignments from "../asset-management/pages/AssetAssignments";
import AssetReturns from "../asset-management/pages/AssetReturns";
import AssetCodeScanner from "../asset-management/pages/AssetCodeScanner";
import PublicAssetTracking from "../asset-management/pages/PublicAssetTracking";

const assetManagementRoutes = [
    {
        path: "/asset-tracking/:token",
        element: <PublicAssetTracking />,
    },
    {
        path: "/asset-management/asset-operations/qr-code-barcode",
        element: <ProtectedRoute roles={["admin"]}><AssetCodeScanner /></ProtectedRoute>,
    },
    {
        path: "/asset-management/configurations/vehicle-lists",
        element: <ProtectedRoute roles={["admin"]}><VehicleLists /></ProtectedRoute>,
    },
    {
        path: "/asset-management/asset-list",
        element: <ProtectedRoute roles={["admin"]}><Assets /></ProtectedRoute>,
    },
    {
        path: "/asset-management/asset-operations/asset-assignment",
        element: <ProtectedRoute roles={["admin"]}><AssetAssignments /></ProtectedRoute>,
    },
    {
        path: "/asset-management/asset-operations/asset-return",
        element: <ProtectedRoute roles={["admin"]}><AssetReturns /></ProtectedRoute>,
    },
];

export default assetManagementRoutes;
