import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { DxSelectBoxModule, DxValidatorModule, DxPopupModule } from 'devextreme-angular';
import { LicenseErrorsComponent } from './error/license-errors/license-errors.component';
import { MepCustomerComponent } from './mep-customer/mep-customer.component';
import { customerReducer, licenseReducer, CustomerEffects, LicenseEffects, initialStateCust, initialStateLicense } from '@hcworkspace/persist';
import { TrialLicenseComponent } from './trial-license/trial-license.component';
import { TrialPopupComponent } from './trial-popup/trial-popup.component';

@NgModule({
  imports: [
    CommonModule,
    DxSelectBoxModule, DxValidatorModule, DxPopupModule,
    StoreModule.forFeature('customer', customerReducer, {initialState: initialStateCust}),
    EffectsModule.forFeature([CustomerEffects]),
    StoreModule.forFeature('license', licenseReducer, { initialState: initialStateLicense }),
    EffectsModule.forFeature([LicenseEffects])
  ],
  declarations: [LicenseErrorsComponent, MepCustomerComponent, TrialLicenseComponent, TrialPopupComponent],
  exports: [MepCustomerComponent]
})
export class LicenseModule {}
