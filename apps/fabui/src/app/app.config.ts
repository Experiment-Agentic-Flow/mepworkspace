import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideMepAuthenticateDataAccess } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { projectsConfig } from './module-configs/projects.config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes),
    provideMepAuthenticateDataAccess(mepAuthenticateDataAccessConfig),
    { provide: ProjectsConfig, useValue: projectsConfig },
  ],
};
