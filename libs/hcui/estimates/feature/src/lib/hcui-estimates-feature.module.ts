import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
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
import { EstimateGridComponent } from './components/estimate-grid/estimate-grid.component';
import { ManageEstimateComponent } from './components/manage-estimate/manage-estimate.component';
import { EstimatesComponent } from './containers/estimates/estimates.component';
import { EstimatesProjectGuard } from './services/estimates-project.guard';
import { EstimatesResolverService } from './services/estimates-resolver.service';
import { UserResolverService } from './services/user-resolver.service';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DuplicateEstimateComponent } from './components/duplicate-estimate/duplicate-estimate.component';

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
  ],
  declarations: [EstimatesComponent, ManageEstimateComponent, EstimateGridComponent, DuplicateEstimateComponent],
  exports: [EstimatesComponent, ManageEstimateComponent, EstimateGridComponent, DuplicateEstimateComponent],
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
