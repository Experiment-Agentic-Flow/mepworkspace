import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  initialState,
  ProjectsEffects,
  PROJECTS_FEATURE_KEY,
  reducer,
  SharedPlatformProjectsDataAccessModule,
} from '@hcworkspace/shared/platform/projects/data-access';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { ProjectsComponent } from './projects/projects.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const projectRoutes: Route[] = [{ path: '', component: ProjectsComponent, canActivate: [MepAuthenticateGuard] }];

@NgModule({
  imports: [
    CommonModule,
    SharedLegacyUiModule,
    SharedPlatformProjectsFeatureModule,
    SharedPlatformProjectsDataAccessModule,
    StoreModule.forFeature(PROJECTS_FEATURE_KEY, reducer, { initialState: initialState }),
    EffectsModule.forFeature([ProjectsEffects]),
  ],
  declarations: [ProjectsComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class LivecountProjectsFeatureModule {}
