import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Route } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { StoreModule } from '@ngrx/store';
import { DxPopupModule } from 'devextreme-angular';
import { ManageProjectComponent } from './components/manage-project/manage-project.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { featureScopeFactory } from './transloco.scope';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

export const projectRoutes: Route[] = [{ path: '', component: ProjectsComponent, canActivate: [MepAuthenticateGuard] }];

@NgModule({
  imports: [
    BrowserAnimationsModule,
    CommonModule,
    SharedLegacyUiModule,
    SharedPlatformProjectsFeatureModule,
    DxPopupModule,
    TranslocoModule,
    FormsModule,
    ScrollingModule,
  ],
  declarations: [ProjectsComponent, ManageProjectComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class LivecountProjectsFeatureModule {}
