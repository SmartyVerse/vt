# Shubh Aarambh invitation clone

## Run locally

Install the Node dependencies once, then start the site and RSVP endpoint:

```powershell
npm install
npm start
```

Open <http://localhost:3000>. The Express server serves the static invitation and accepts RSVP submissions at `/api/rsvp`, saving them to `rsvp.json`. RSVP data is not served as a public static file.

The invitation assets are stored in `assets/`. The original download script can be run again with `powershell -ExecutionPolicy Bypass -File .\fetch_missing_assets.ps1`; it downloads the Poppins font files, which are already included locally. The venue map loads OpenStreetMap tiles and therefore needs an internet connection.

Change the names, dates, event details, and photos in `index.html` and `assets/`.
