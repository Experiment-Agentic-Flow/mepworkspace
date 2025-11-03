import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';
import { DistributorBranchesComponent } from './containers/distributor-branches.component';

export const distributorBranchesFeatureRoutes: Routes = [
  {
    path: '',
    component: DistributorBranchesComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    ModusAngularComponentsModule,
    RouterModule.forChild(distributorBranchesFeatureRoutes)
  ],
  declarations: [DistributorBranchesComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalDistributorBranchesFeatureModule {}