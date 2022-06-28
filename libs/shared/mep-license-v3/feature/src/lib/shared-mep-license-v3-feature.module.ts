import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxValidatorModule } from 'devextreme-angular';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepCustomerComponent } from './components/mep-customer/mep-customer.component';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { InvalidLicenseComponent } from './components/invalid-license/invalid-license.component';
import { SharedUserInterfaceMepInfographicModule } from 'libs/shared/user-interface/mep-infographic/src/lib/shared-user-interface-mep-infographic.module';

@NgModule({
  declarations: [MepCustomerComponent, InvalidLicenseComponent],
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule,
    ReactiveFormsModule,
    SharedLegacyUtilsCommonModule,
    DxSelectBoxModule,
    DxValidatorModule,
    DxPopupModule,
    DxButtonModule,
    TranslocoModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepInfographicModule
  ],
  exports: [MepCustomerComponent, InvalidLicenseComponent],
})
export class SharedMepLicenseV3FeatureModule {}
