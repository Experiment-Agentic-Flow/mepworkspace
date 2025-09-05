import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Route } from '@angular/router';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { ManageProjectComponent } from './components/manage-project/manage-project.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';

export const projectRoutes: Route[] = [
  { path: '', component: ProjectsComponent, canActivate: [canActivateWithValidAuthentication] },
];

@NgModule({
  imports: [
    BrowserAnimationsModule,
    CommonModule,
    SharedLegacyUiModule,
    SharedPlatformProjectsFeatureModule,
    DxPopupModule,
    TranslocoModule,
    TranslocoLocaleModule,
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
