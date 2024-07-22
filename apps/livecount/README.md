# LiveCount

## Build and serve a dev build locally

Besides using `nx serve`, it can be useful to test the output of a build as it would be in the dev environment. This is useful for example for verifying that the final output is compatible with an older Chromium version (such as Chromium 67 used in Accubid Classic 15).

1. Build the application with the "dev-local" environment. This includes the dev configuration, but with the localhost Trimble Cloud Console application which uses `http://localhost:4300/login` as the Trimble Identity callback URL.

```bash
npm run build-livecount:dev-local
```

2. Serve the build result at `localhost:4300` using `lite-server`

```bash
npm run serve-dist-livecount
```

## Download older versions of Chromium

How to find and download old versions: https://superuser.com/a/1361373/628091 ( https://www.chromium.org/getting-involved/download-chromium/ )

- We no longer support Classic 14 (Chromium 55) - last confirmed in June 2023.
- Chromium 67 (~ Accubid Classic 15) https://commondatastorage.googleapis.com/chromium-browser-snapshots/index.html?prefix=Win_x64/550431/
