import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { DeveloperBranchConfigComponent } from './containers/developer-branch-config.component';

export const developerBranchConfigFeatureRoutes: Routes = [
  {
    path: ':id',
    component: DeveloperBranchConfigComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    RouterModule.forChild(developerBranchConfigFeatureRoutes)
  ],
  declarations: [DeveloperBranchConfigComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalDeveloperBranchConfigFeatureModule {}