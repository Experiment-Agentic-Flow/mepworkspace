import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AdminAssistPortalSharedFeatureModule } from '@hcworkspace/admin-assist-portal/shared/feature';
import { IntegratedDistributorsComponent } from './containers/integrated-distributors.component';

export const integratedDistributorsFeatureRoutes: Routes = [
  {
    path: '',
    component: IntegratedDistributorsComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSpinnerModule,
    AdminAssistPortalSharedFeatureModule,
    RouterModule.forChild(integratedDistributorsFeatureRoutes)
  ],
  declarations: [
    //Components
    IntegratedDistributorsComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalIntegratedDistributorsFeatureModule {}
