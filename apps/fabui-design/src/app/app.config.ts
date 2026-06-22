/**
 * Not used for browser bootstrap: `main.ts` uses `AppModule`. Keep tokens in sync with
 * [app.module.ts](app.module.ts) providers (Corsa base URL, 3D viewer URL, `HTTP_INTERCEPTORS`).
 */
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideMepAuthenticateDataAccess } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { projectsConfig } from './module-configs/projects.config';
import {
  FABUI_DESIGN_3D_VIEWER_REMOTE_URL,
  FABUI_DESIGN_CORSA_API_URI,
  FEATURE_VISIBILITY_ENV_TYPE,
} from '@hcworkspace/fabui-design/shared/util';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes),
    provideMepAuthenticateDataAccess(mepAuthenticateDataAccessConfig),
    { provide: ProjectsConfig, useValue: projectsConfig },
    { provide: FEATURE_VISIBILITY_ENV_TYPE, useValue: environment.type },
    { provide: FABUI_DESIGN_CORSA_API_URI, useValue: environment.corsaURI },
    {
      provide: FABUI_DESIGN_3D_VIEWER_REMOTE_URL,
      useValue: environment.fab3dViewerRemoteUrl ?? 'http://localhost:4202',
    },
  ],
};
