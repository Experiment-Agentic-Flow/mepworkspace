import { MepCustomerComponent } from './mep-customer/mep-customer.component';
import { LicenseErrorsComponent } from './license-errors/license-errors.component'
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepLicenseConfigService } from './config/MepLicenseConfigService';
import { MepLicenseConfig } from '..';
import { DxSelectBoxModule, DxValidatorModule, DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { TranslocoModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

@NgModule({
  declarations: [MepCustomerComponent, LicenseErrorsComponent],
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule,
    ReactiveFormsModule,
    UtilsCommonModule,
    DxSelectBoxModule, DxValidatorModule, DxPopupModule, DxButtonModule,
    EstimateModelsModule,
    TranslocoModule
  ],
  exports: [MepCustomerComponent, LicenseErrorsComponent]
})
export class MeplicenseModule {
  static forRoot(config: MepLicenseConfig): ModuleWithProviders<MeplicenseModule> {
    return {
      ngModule: MeplicenseModule,
      providers: [{ provide: MepLicenseConfigService, useValue: config }]
    };
  }
}
