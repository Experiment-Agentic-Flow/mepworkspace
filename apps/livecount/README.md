# LiveCount

## Build and serve a dev build locally

Besides using `nx serve`, it can be useful to test the output of a build as it would be in the dev environment. This is useful for example for verifying that the final output is compatible with an older Chromium version (such as Chromium 67 used in Accubid Classic 15).

1. Build the application with the "dev-local" environment. This includes the dev configuration, but with the localhost Trimble Cloud Console application which uses `http://localhost:4200/login` as the Trimble Identity callback URL.
```bash
npm run build-livecount:dev-local
```

2. Serve the build result at `localhost:4200` using `lite-server`
```bash
npm run serve-dist-livecount
```
