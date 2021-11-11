import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FlexLayoutModule } from '@angular/flex-layout';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { AntiFeatureFlagGuard, FeatureFlagGuard, UtilsCommonModule } from '@hcworkspace/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxButtonModule,
  DxDateBoxModule,
  DxDropDownButtonModule,
  DxFormModule,
  DxMenuModule,
  DxPopupModule,
  DxRadioGroupModule,
  DxScrollViewModule,
  DxTextBoxModule,
  DxValidationSummaryModule,
} from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EstimateGridComponent } from './components/estimate-grid/estimate-grid.component';
import { ManageEstimateComponent } from './components/manage-estimate/manage-estimate.component';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { EstimatesProjectGuard } from './services/estimates-project.guard';
import { EstimatesResolverService } from './services/estimates-resolver.service';
import { UserResolverService } from './services/user-resolver.service';

export const estimatesRoutes: Route[] = [
  {
    path: '',
    component: EstimatesComponent,
    resolve: {
      EstimatesResolverService,
      user: UserResolverService,
    },
    data: {
      antiFeatureFlagGuard: { name: 'TruEst_Projects', redirectTo: '', useDefaultRedirect: true },
    },
    canActivate: [AntiFeatureFlagGuard],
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
      menuType: HcuiMenuType.Projects,
      menuItemIds: ['menuEstimates'],
    },
    canActivate: [FeatureFlagGuard, EstimatesProjectGuard],
    canActivateChild: [FeatureFlagGuard],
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
    FlexLayoutModule,
  ],
  declarations: [EstimatesComponent, ManageEstimateComponent, EstimateGridComponent],
  providers: [EstimatesResolverService, UserResolverService, EstimatesProjectGuard],
})
export class HcuiEstimatesFeatureModule {}
