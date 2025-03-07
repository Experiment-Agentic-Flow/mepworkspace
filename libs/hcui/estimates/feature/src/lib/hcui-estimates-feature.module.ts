import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedEstimatingEstimatesFeatureModule } from '@hcworkspace/shared/estimating/estimates/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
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
  DxTooltipModule,
  DxValidationSummaryModule,
} from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { HcuiAllEstimateGridComponent } from './components/all-estimate-grid/all-estimate-grid.component';
import { HcuiEstimateGridComponent } from './components/estimate-grid/estimate-grid.component';
import { ManageEstimateComponent } from './components/manage-estimate/manage-estimate.component';
import { SelectEstimateComponent } from './components/select-estimate/select-estimate.component';
import { AllEstimatesComponent } from './containers/all-estimates/all-estimates.component';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { CreateEstimateResolverService } from './services/create-estimate-resolver.service';
import { EstimatesProjectGuard } from './services/estimates-project.guard';
import { UserResolverService } from './services/user-resolver.service';
import { featureScopeFactory } from './transloco.scope';
import { HcuiMcaaDataAccessModule } from '@hcworkspace/hcui/mcaa/data-access';

@NgModule({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    SharedUserInterfaceMepSpinnerModule,
    DxButtonModule,
    DxPopupModule,
    DxMenuModule,
    DxTextBoxModule,
    DxFormModule,
    DxValidationSummaryModule,
    DxScrollViewModule,
    DxDropDownButtonModule,
    DxRadioGroupModule,
    SharedLegacyUtilsCommonModule,
    FeatureToggleModule,
    TranslocoModule,
    TranslocoLocaleModule,
    NgSelectModule,
    DxDateBoxModule,
    SharedLegacyUiModule,
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepDialogModule,
    SharedPlatformProjectsFeatureModule,
    SharedEstimatingEstimatesFeatureModule,
    SharedUserInterfaceMepSnackbarModule,
    HcuiMcaaDataAccessModule.forRoot(),
    DxTooltipModule,
  ],
  declarations: [
    EstimatesComponent,
    ManageEstimateComponent,
    HcuiEstimateGridComponent,
    SelectEstimateComponent,
    AllEstimatesComponent,
    HcuiAllEstimateGridComponent,
  ],
  exports: [EstimatesComponent, ManageEstimateComponent, AllEstimatesComponent, HcuiAllEstimateGridComponent],
  providers: [
    CreateEstimateResolverService,
    UserResolverService,
    EstimatesProjectGuard,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiEstimatesFeatureModule { }
