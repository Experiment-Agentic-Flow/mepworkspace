import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { mepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { RequisitionsComponent } from './containers/requisitions/requisitions.component';
import { RequisitionDetailsComponent } from './components/requisition-details.component';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxmobileSharedFeatureModule } from '@hcworkspace/sxmobile/shared/feature';

export const requisitionsRoutes: Route[] = [
  {
    path: '',
    canActivate: [mepAuthenticateGuard],
    component: RequisitionsComponent,
  },
  {
    path: 'requisitions/:requisitionId',
    canActivate: [mepAuthenticateGuard],
    component: RequisitionDetailsComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(requisitionsRoutes),
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepCardModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SxmobileSharedFeatureModule,
  ],
  declarations: [RequisitionsComponent, RequisitionDetailsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SxmobileRequisitionsFeatureModule {}
