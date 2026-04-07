Security note
- Do NOT commit your API key to public repositories. If you placed the API key into `index.html` for testing, remove it before committing.
- If you accidentally exposed your key (e.g., pasted into chat or a public repo), immediately regenerate (rotate) the key in Google Cloud Console and delete the exposed key.
- For safer local usage, consider loading the API key from a local development script or server-side endpoint and keep keys out of source files.
# Church Finder — Map Viewer (Orange County)

Overview
- Minimal starter that loads the Google Maps JavaScript API and centers the map on Orange County, CA.

Setup
1. Get a Google Maps JavaScript API key at https://console.cloud.google.com/apis/credentials.
2. Enable the **Maps JavaScript API** (and **Places API** later if you want place search).
3. Edit `index.html` and replace `YOUR_API_KEY` in the script URL with your API key.

Run locally
- Using Python 3 (quick):

```powershell
cd "c:\Users\Krippner\Documents\Code\Tracing the Cross\church-finder"
python -m http.server 8000
# then open http://localhost:8000 in your browser
```

Next steps
- Import church POIs (Places API or CSV) and render markers.
- Add filters, search, and detail cards.
