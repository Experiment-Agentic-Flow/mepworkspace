import { HcuiSharedUiModule } from './../../../../shared/ui/src/lib/hcui-shared-ui.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { CreateComponent } from './components/create/create.component';
import { FlexLayoutModule } from '@angular/flex-layout';
import {
  DxButtonModule,
  DxPopupModule,
  DxMenuModule,
  DxTextBoxModule,
  DxFormModule,
  DxValidationSummaryModule,
  DxScrollViewModule,
  DxDropDownButtonModule,
  DxRadioGroupModule,
  DxDateBoxModule,
} from 'devextreme-angular';
import { EstimateListComponent } from './components/estimate-list/estimate-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { FeatureFlagGuard, UtilsCommonModule } from '@hcworkspace/utils-common';
import { NewestimateComponent } from './components/newestimate/newestimate.component';
import { StartsWithPipe, ContainsPipe } from './components/estimate-list/list-filters.pipe';
import { EstimateNameComponent } from './components/estimate-name/estimate-name.component';

import { EstimatesResolverService } from './services/estimates-resolver.service';
import { UserResolverService } from './services/user-resolver.service';
import { DupestimateComponent } from './components/dupestimate/dupestimate.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FeatureToggleModule } from 'ngx-feature-toggle';

import { UiCommonModule } from '@hcworkspace/ui-common';

import { NgSelectModule } from '@ng-select/ng-select';
import { SharedUiModule } from '@hcworkspace/shared/ui';

import { EstimateGridComponent } from './components/estimate-grid/estimate-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { ManageEstimateComponent } from './components/manage-estimate/manage-estimate.component';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { IndustryCellTemplateComponent } from './components/estimate-grid/templates/industry-cell-template.component';
import { StatusCellTemplateComponent } from './components/estimate-grid/templates/status-cell-template.component';
import { MenuType } from '@hcworkspace/data-models/estimate-models';

export const estimatesRoutes: Route[] = [
  {
    path: '',
    component: EstimatesComponent,
    resolve: {
      EstimatesResolverService,
      user: UserResolverService,
    },
  },
  {
    path: ':projectId',
    pathMatch: 'full',
    component: EstimatesComponent,
    resolve: {
      EstimatesResolverService,
      user: UserResolverService,
    },
    data: {
      featureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
      menuType: MenuType.Home,
    },
    canActivate: [FeatureFlagGuard],
    canActivateChild: [FeatureFlagGuard]
  },
];

@NgModule({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    UiCommonModule,
    HcuiSharedUiModule,
    DxButtonModule,
    DxPopupModule,
    DxMenuModule,
    DxTextBoxModule,
    DxFormModule,
    DxValidationSummaryModule,
    DxScrollViewModule,
    DxDropDownButtonModule,
    DxRadioGroupModule,
    UtilsCommonModule,
    FeatureToggleModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    NgSelectModule,
    DxDateBoxModule,
    SharedUiModule,
    HcuiSharedUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    FlexLayoutModule
  ],
  declarations: [
    EstimatesComponent,
    CreateComponent,
    EstimateListComponent,
    NewestimateComponent,
    StartsWithPipe,
    ContainsPipe,
    EstimateNameComponent,
    DupestimateComponent,
    ManageEstimateComponent,
    EstimateGridComponent,
    IndustryCellTemplateComponent,
    StatusCellTemplateComponent,
  ],
  providers: [EstimatesResolverService, UserResolverService],
})
export class HcuiEstimatesFeatureModule {}
