# LINE Coffee Order LIFF

Cloudflare Pages settings:
- Root directory: `/`
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variable: `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com`

Set the deployed Pages URL as the LIFF Endpoint URL in the LINE Developers Console. Add this exact Pages origin to backend `CORS_ORIGINS`.


## Product detail deep links

The LIFF menu reads the shared catalog from `GET /api/menu`. Product Flex buttons open `https://liff.line.me/<LIFF_ID>?productId=<product-id>` and LIFF opens the selected product detail sheet, including customization options when enabled. Hidden products (`available=false`) are not shown and cannot be ordered.
