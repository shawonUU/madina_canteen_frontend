import ProtectedRoute from "../../app/router/ProtectedRoute";
import AssetCategories from "../asset-management/pages/AssetCategories";
import AssetSubCategories from "../asset-management/pages/AssetSubCategories";
import AssetGroups from "../asset-management/pages/AssetGroups";
import AssignmentTypes from "../asset-management/pages/AssignmentTypes";
import Assets from "../asset-management/pages/Assets";
import ComponentAndPositions from "../asset-management/pages/ComponentPositions";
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
        path: "/asset-management/configurations/asset-categories",
        element: <ProtectedRoute roles={["admin"]}><AssetCategories /></ProtectedRoute>,
    },
    {
        path: "/asset-management/configurations/asset-sub-categories",
        element: <ProtectedRoute roles={["admin"]}><AssetSubCategories /></ProtectedRoute>,
    },
    {
        path: "/asset-management/configurations/asset-groups",
        element: <ProtectedRoute roles={["admin"]}><AssetGroups /></ProtectedRoute>,
    },
    {
        path: "/asset-management/configurations/asset-list",
        element: <ProtectedRoute roles={["admin"]}><Assets /></ProtectedRoute>,
    },
    {
        path: "/asset-management/configurations/component-and-position",
        element: <ProtectedRoute roles={["admin"]}><ComponentAndPositions /></ProtectedRoute>,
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
