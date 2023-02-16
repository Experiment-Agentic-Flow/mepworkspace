import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { ProjectComponent } from './projects/projects.component';
import {
  initialState,
  ProjectsEffects,
  PROJECTS_FEATURE_KEY,
  reducer,
  SharedPlatformProjectsDataAccessModule,
} from '@hcworkspace/shared/platform/projects/data-access';
import { EffectsModule } from '@ngrx/effects';
import { Route } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StoreModule } from '@ngrx/store';

export const projectRoutes: Route[] = [{ path: '', component: ProjectComponent, canActivate: [MepAuthenticateGuard] }];

@NgModule({
  imports: [
    CommonModule,
    SharedLegacyUiModule,
    SharedPlatformProjectsFeatureModule,
    SharedPlatformProjectsDataAccessModule,
    StoreModule.forFeature(PROJECTS_FEATURE_KEY, reducer, { initialState: initialState }),
    EffectsModule.forFeature([ProjectsEffects]),
  ],
  declarations: [ProjectComponent],
})
export class LivecountProjectsFeatureModule {}
