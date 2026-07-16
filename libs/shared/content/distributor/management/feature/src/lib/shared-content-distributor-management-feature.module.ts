import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxDataGridModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { Route, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';

import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { AddDistributorComponent } from './components/add-distributor/add-distributor.component';
import { DistributorManagementComponent } from './containers/distributor-management.component';
import { DistributorsGridComponent } from './components/distributors-grid/distributors-grid.component';
import { RelationshipStatusCellTemplateComponent } from './components/distributors-grid/templates/relationship-status-cell-template.component';
import { DistributorDistanceCellTemplateComponent } from './components/add-distributor/templates/distributor-distance-cell-template.component';
import { RequestConnectionDialogComponent } from './components/request-connection-dialog/request-connection-dialog.component';
import { SharedContentDistributorSharedLegacyUiModule } from '@hcworkspace/shared/content/distributor/shared/ui';
import { DistributorsSelectComponent } from './components/distributors-select/distributors-select.component';
import { RequestDistributorComponent } from './components/request-distributor/request-distributor.component';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DistributorActionsCellTemplateComponent } from './components/distributors-grid/templates/distributor-actions-cell-template.component';
import { EditRelationshipComponent } from './components/edit-relationship-dialog/edit-relationship-dialog.component';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { EmailAddressesCellTemplateComponent } from './components/distributors-grid/templates/email-addresses-cell-template.component';
import { SharedContentDistributorManagementDataAccessModule } from '@hcworkspace/shared/content/distributor/management/data-access';

export const distributorsFeatureRoutes: Route[] = [
  {
    path: '',
    component: DistributorManagementComponent,
    data: {
      menuType: 'Home',
    },
    children: [
      {
        path: '',
        component: DistributorsGridComponent,
        data: {
          breadcrumb: { skip: true },
          menuType: 'Home',
        },
      },
      {
        path: 'add',
        component: AddDistributorComponent,
        data: {
          breadcrumb: { skip: true },
          menuType: 'Home',
        },
      },
      {
        path: 'recommendSupplier',
        component: RequestDistributorComponent,
        data: {
          breadcrumb: { skip: true },
          menuType: 'Home',
        },
      },
    ],
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    TranslocoModule,
    DxDataGridModule,
    DxTooltipModule,
    RouterModule,
    SharedLegacyUiModule,
    SharedContentDistributorSharedLegacyUiModule,
    SharedUserInterfaceMepChipsModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedContactsUiModule,
    DxPopupModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    SharedContentDistributorManagementDataAccessModule,
  ],
  declarations: [
    DistributorManagementComponent,
    DistributorsGridComponent,
    DistributorsSelectComponent,
    RelationshipStatusCellTemplateComponent,
    DistributorActionsCellTemplateComponent,
    DistributorDistanceCellTemplateComponent,
    EmailAddressesCellTemplateComponent,
    AddDistributorComponent,
    RequestConnectionDialogComponent,
    RequestDistributorComponent,
    EditRelationshipComponent,
  ],
  exports: [DistributorsSelectComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedContentDistributorManagementFeatureModule {}
