import { MepCustomerComponent } from './mep-customer/mep-customer.component';
import { LicenseErrorsComponent } from './license-errors/license-errors.component'
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepLicenseConfigService } from './config/MepLicenseConfigService';
import { MepLicenseConfig } from '..';
import { DxSelectBoxModule, DxValidatorModule, DxPopupModule, DxButtonModule } from 'devextreme-angular';

@NgModule({
  declarations: [MepCustomerComponent, LicenseErrorsComponent],
  imports: [CommonModule,
    DxSelectBoxModule, DxValidatorModule, DxPopupModule, DxButtonModule,
  ],
  exports: [MepCustomerComponent, LicenseErrorsComponent]
})
export class MeplicenseModule {

  static forRoot(config: MepLicenseConfig): ModuleWithProviders {
    return {
      ngModule: MeplicenseModule,
      providers: [{ provide: MepLicenseConfigService, useValue: config }]
    };
  }
  
}
