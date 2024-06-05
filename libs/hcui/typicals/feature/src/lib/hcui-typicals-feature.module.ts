import { TypicalsType } from './../../../model/src/lib/models/typicals.model';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageTypicalsComponent } from './containers/manage-typicals/manage-typicals.component';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import { Route, RouterModule } from '@angular/router';


export const TypicalsTypeRoutes: Route[] = [
  {
    path: '',
    component: ManageTypicalsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      featureFlagGuard: {
        name: 'TruEst_DEV_Typicals',
        redirectTo: '/all-estimates',
        useDefaultRedirect: false,
      },
    },
  },
  {
    path: '',
    component: ManageTypicalsComponent,
    outlet: 'mep-typicals-content',
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forRoot(TypicalsTypeRoutes, { scrollPositionRestoration: 'enabled' }),
    ManageTypicalsComponent,
  ],
  declarations: [],
  exports: [ManageTypicalsComponent],
})
export class HcuiTypicalsFeatureModule {}
