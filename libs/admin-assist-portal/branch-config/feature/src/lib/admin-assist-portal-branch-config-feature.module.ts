import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { BranchConfigComponent } from './containers/branch-config.component';
import { AdminAssistPortalSharedFeatureModule } from '@hcworkspace/admin-assist-portal/shared/feature';

export const branchConfigFeatureRoutes: Routes = [
  {
    path: ':id',
    component: BranchConfigComponent,
  },
];

@NgModule({
  imports: [
    RouterModule,
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    AdminAssistPortalSharedFeatureModule,
    RouterModule.forChild(branchConfigFeatureRoutes),
  ],
  declarations: [BranchConfigComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalBranchConfigFeatureModule {}
