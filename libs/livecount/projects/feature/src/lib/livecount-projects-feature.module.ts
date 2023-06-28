import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Route } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  PROJECTS_FEATURE_KEY,
  ProjectsEffects,
  SharedPlatformProjectsDataAccessModule,
  initialState,
  reducer,
} from '@hcworkspace/shared/platform/projects/data-access';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DxPopupModule } from 'devextreme-angular';
import { ManageProjectComponent } from './components/manage-project/manage-project.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { SetProjectComponent } from './components/set-project/set-project.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

export const projectRoutes: Route[] = [{ path: '', component: ProjectsComponent, canActivate: [MepAuthenticateGuard] }];

@NgModule({
  imports: [
    BrowserAnimationsModule,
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
  declarations: [ProjectsComponent, SetProjectComponent, ManageProjectComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class LivecountProjectsFeatureModule {}
