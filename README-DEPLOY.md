# LINE Coffee Order LIFF

Cloudflare Pages settings:
- Root directory: `/`
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variable: `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com`

Set the deployed Pages URL as the LIFF Endpoint URL in the LINE Developers Console. Add this exact Pages origin to backend `CORS_ORIGINS`.
