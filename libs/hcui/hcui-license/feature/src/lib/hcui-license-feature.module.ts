import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { DxSelectBoxModule, DxValidatorModule, DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { MepCustomerComponent } from './components/mep-customer/mep-customer.component';
import { LicenseExpiredComponent } from './components/license-expired/license-expired.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

@NgModule({
  declarations: [MepCustomerComponent, LicenseExpiredComponent],
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule,
    ReactiveFormsModule,
    SharedLegacyUtilsCommonModule,
    SharedLegacyUiModule,
    DxSelectBoxModule,
    DxValidatorModule,
    DxPopupModule,
    DxButtonModule,
    TranslocoModule,

  ],
  exports: [MepCustomerComponent, LicenseExpiredComponent],
})
export class HcuiLicenseFeatureModule {}
