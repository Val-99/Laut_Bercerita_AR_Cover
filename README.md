# AR Laut Bercerita Cover

Small browser AR demo using MindAR image tracking.

## Run

Start a local web server from this folder:

```powershell
python -m http.server 8080
```

Open:

```text
http://localhost:8080
```

Pick a target, allow camera access, and point the camera at the matching cover image.

## Cache behavior

This project uses a fresh cache token on every page load for:

- `styles.css`
- `app.js`
- `.mind` target files
- `.glb` model files

That means the simplest workflow is:

1. edit files
2. reload the page
3. start AR again

## Files

- `index.html` loads A-Frame and MindAR.
- `app.js` creates the AR scene and switches between GLB scenes.
- `styles.css` styles the setup panel and status label.
- `target_image/*.mind` contains the MindAR image target files.
