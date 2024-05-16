import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { ReportsComponent } from './components/reports/reports.component';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';

export const reportsRoutes: Route[] = [
  {
    path: '',
    component: ReportsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      featureFlagGuard: {
        name: 'TruEst_DEV_QuotationbyAreaReport',
        redirectTo: '',
        useDefaultRedirect: false,
      },
      menuType: 'Estimates',
      breadcrumb: { skip: true }
    },
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    PowerBIEmbedModule
  ],
  declarations: [ReportsComponent],
})
export class HcuiSharedReportsFeatureModule { }
