import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { RequisitionsComponent } from './containers/requisitions/requisitions.component';
import { RequisitionDetailsComponent } from './components/requisition-details.component';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxmobileSharedFeatureModule } from '@hcworkspace/sxmobile/shared/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';

export const requisitionsRoutes: Route[] = [
  {
    path: '',
    canActivate: [canActivateWithValidAuthentication],
    component: RequisitionsComponent,
  },
  {
    path: 'requisitions/:requisitionId',
    canActivate: [canActivateWithValidAuthentication],
    component: RequisitionDetailsComponent,
    data: {
      topBarElements: {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
      } as TopBarElements,
      headerDropdown: true,
      search: true,
      keepSearchValue: true,
      navigationBar: true,
    },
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
