import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedEstimatingEstimatesFeatureModule } from '@hcworkspace/shared/estimating/estimates/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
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
import { HcuiEstimateGridComponent } from './components/estimate-grid/estimate-grid.component';
import { ManageEstimateComponent } from './components/manage-estimate/manage-estimate.component';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { EstimatesProjectGuard } from './services/estimates-project.guard';
import { UserResolverService } from './services/user-resolver.service';
import { featureScopeFactory } from './transloco.scope';
import { SelectEstimateComponent } from './components/select-estimate/select-estimate.component';
import { ProjectEstimatesResolverService } from './services/project-estimates-resolver.service';
import { AllEstimatesComponent } from './containers/all-estimates/all-estimates.component';
import { HcuiAllEstimateGridComponent } from './components/all-estimate-grid/all-estimate-grid.component';
import { ProjectNameCellTemplateComponent } from './components/all-estimate-grid/templates/project-name-cell-template.component';

@NgModule({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    SharedLegacyUiCommonModule,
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
    DxTooltipModule,
  ],
  declarations: [
    EstimatesComponent,
    ManageEstimateComponent,
    HcuiEstimateGridComponent,
    SelectEstimateComponent,
    AllEstimatesComponent,
    HcuiAllEstimateGridComponent,
    ProjectNameCellTemplateComponent
  ],
  exports: [EstimatesComponent, ManageEstimateComponent, AllEstimatesComponent, HcuiAllEstimateGridComponent],
  providers: [
    ProjectEstimatesResolverService,
    UserResolverService,
    EstimatesProjectGuard,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiEstimatesFeatureModule {}
