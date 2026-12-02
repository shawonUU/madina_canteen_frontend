# Asset Management Frontend

- Asset Type screen and routes are removed.
- Asset Register creates and edits assets without an Asset Type field.
- Asset Assignment assigns an asset to a vehicle; there is no employee selector or employee ID.
- Asset Return receives an assigned asset back from its vehicle.
- QR Code / Barcode Scanner route: `/asset-management/qr-code-barcode`.
- Public tracking page: `/asset-tracking/:token` (not protected by login).

## Environment
Add to frontend `.env`:

`VITE_PUBLIC_ASSET_URL=https://support.madinameritime.com`

## Router and menu
Register the exported `assetManagementRoutes` in the app router. Add a sidebar item labelled **QR Code / Barcode** pointing to `/asset-management/qr-code-barcode`. The uploaded frontend archive did not include the global `side-nav` component/menu configuration, so that external menu file could not be edited here.

## Scanner requirements
Camera scanning uses `@zxing/browser` and `getUserMedia`; it supports QR codes and common barcodes in modern browsers. HTTPS and camera permission are required. Manual URL entry is included as a fallback. Install dependency with `npm install @zxing/browser`.
