import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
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
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DxPopupModule } from 'devextreme-angular';
import { ProjectModalsComponent } from './components/project-modals/project-modals.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const projectRoutes: Route[] = [{ path: '', component: ProjectsComponent, canActivate: [MepAuthenticateGuard] }];

@NgModule({
  imports: [
    CommonModule,
    SharedLegacyUiModule,
    SharedPlatformProjectsFeatureModule,
    SharedPlatformProjectsDataAccessModule,
    DxPopupModule,
    TranslocoModule,
    FormsModule,
    ScrollingModule,
    StoreModule.forFeature(PROJECTS_FEATURE_KEY, reducer, { initialState: initialState }),
    EffectsModule.forFeature([ProjectsEffects]),
  ],
  declarations: [ProjectsComponent, ProjectModalsComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class LivecountProjectsFeatureModule {}
