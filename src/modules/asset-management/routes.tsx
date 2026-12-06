import ProtectedRoute from "../../app/router/ProtectedRoute";
import AssetCategories from "../asset-management/pages/AssetCategories";
import AssignmentTypes from "../asset-management/pages/AssignmentTypes";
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
        path: "/asset-management/qr-code-barcode",
        element: <ProtectedRoute roles={["admin"]}><AssetCodeScanner /></ProtectedRoute>,
    },
    {
        path: "/asset-management/assignment-types",
        element: <ProtectedRoute roles={["admin"]}><AssignmentTypes /></ProtectedRoute>,
    },
    {
        path: "/asset-management/asset-categories",
        element: <ProtectedRoute roles={["admin"]}><AssetCategories /></ProtectedRoute>,
    },
    {
        path: "/asset-management/asset-list",
        element: <ProtectedRoute roles={["admin"]}><Assets /></ProtectedRoute>,
    },
    {
        path: "/asset-management/asset-assignments",
        element: <ProtectedRoute roles={["admin"]}><AssetAssignments /></ProtectedRoute>,
    },
    {
        path: "/asset-management/asset-returns",
        element: <ProtectedRoute roles={["admin"]}><AssetReturns /></ProtectedRoute>,
    },
];

export default assetManagementRoutes;
