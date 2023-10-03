import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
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
  DxValidationSummaryModule,
} from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DuplicateEstimateComponent } from './components/duplicate-estimate/duplicate-estimate.component';
import { HcuiEstimateGridComponent } from './components/estimate-grid/estimate-grid.component';
import { ManageEstimateComponent } from './components/manage-estimate/manage-estimate.component';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { EstimatesProjectGuard } from './services/estimates-project.guard';
import { EstimatesResolverService } from './services/estimates-resolver.service';
import { UserResolverService } from './services/user-resolver.service';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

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
    TranslocoLocaleModule.forRoot(),
    NgSelectModule,
    DxDateBoxModule,
    SharedLegacyUiModule,
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepDialogModule,
    SharedPlatformProjectsFeatureModule,
    SharedEstimatingEstimatesFeatureModule,
  ],
  declarations: [EstimatesComponent, ManageEstimateComponent, HcuiEstimateGridComponent, DuplicateEstimateComponent],
  exports: [EstimatesComponent, ManageEstimateComponent, HcuiEstimateGridComponent],
  providers: [EstimatesResolverService, UserResolverService, EstimatesProjectGuard],
})
export class HcuiEstimatesFeatureModule {
  public static overrideTranslations(translations: any): ModuleWithProviders<HcuiEstimatesFeatureModule> {
    return {
      ngModule: HcuiEstimatesFeatureModule,
      providers: [
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
            loader: featureScopeLoader(translations),
          },
          multi: true,
        },
      ],
    };
  }
}
