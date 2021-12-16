import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule } from 'devextreme-angular';
import { Route, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';

import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { AddDistributorComponent } from './components/add-distributor/add-distributor.component';
import { DistributorManagementComponent } from './containers/distributor-management.component';
import { DistributorsGridComponent } from './components/distributors-grid/distributors-grid.component';
import { DistributorStatusCellTemplateComponent } from './components/distributors-grid/templates/distributor-status-cell-template.component';
import { DistributorDistanceCellTemplateComponent } from './components/add-distributor/templates/distributor-distance-cell-template.component';
import { RequestConnectionDialogComponent } from './components/request-connection-dialog/request-connection-dialog.component';
import { SharedContentDistributorSharedUiModule } from '@hcworkspace/shared/content/distributor/shared/ui';
import { DistributorsSelectComponent } from './components/distributors-select/distributors-select.component';

export const distributorsFeatureRoutes: Route[] = [
  {
    path: '',
    component: DistributorManagementComponent,
    data: {
      menuType: HcuiMenuType.Home,
    },
    children: [
      {
        path: '',
        component: DistributorsGridComponent,
        data: {
          menuType: HcuiMenuType.Home,
        },
      },
      {
        path: 'add',
        component: AddDistributorComponent,
        data: {
          menuType: HcuiMenuType.Home,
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
    TranslocoModule,
    DxDataGridModule,
    RouterModule,
    SharedUiModule,
    SharedContentDistributorSharedUiModule,
  ],
  declarations: [
    DistributorManagementComponent,
    DistributorsGridComponent,
    DistributorsSelectComponent,
    DistributorStatusCellTemplateComponent,
    DistributorDistanceCellTemplateComponent,
    AddDistributorComponent,
    RequestConnectionDialogComponent,
  ],
  exports: [DistributorsSelectComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedContentDistributorManagementFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
