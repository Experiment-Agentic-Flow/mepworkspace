import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule } from 'devextreme-angular';
import { Route, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';

import { MenuType } from '@hcworkspace/data-models/estimate-models';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { AddDistributorComponent } from './components/add-distributor/add-distributor.component';
import { DistributorManagementComponent } from './containers/distributor-management.component';
import { DistributorsGridComponent } from './components/distributors-grid/distributors-grid.component';
import { DistributorStatusCellTemplateComponent } from './components/distributors-grid/templates/distributor-status-cell-template.component';
import { NoDistributorsComponent } from './components/no-distributors/no-distributors.component';
import { BeginYourSearchComponent } from './components/begin-your-search/begin-your-search.component';
import { RequestConnectionDialogComponent } from './components/request-connection-dialog/request-connection-dialog.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

export const distributorsFeatureRoutes: Route[] = [
  {
    path: '',
    component: DistributorManagementComponent,
    data: {
      menuType: MenuType.Home,
    },
    children: [
      {
        path: '',
        component: DistributorsGridComponent,
        data: {
          menuType: MenuType.Home,
        },
      },
      {
        path: 'add',
        component: AddDistributorComponent,
        data: {
          menuType: MenuType.Home,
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
    UtilsCommonModule,
  ],
  declarations: [
    DistributorManagementComponent,
    DistributorsGridComponent,
    DistributorStatusCellTemplateComponent,
    NoDistributorsComponent,
    AddDistributorComponent,
    BeginYourSearchComponent,
    RequestConnectionDialogComponent,
  ],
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
export class SharedDistributorManagementFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
