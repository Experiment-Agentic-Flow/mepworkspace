import { EffectsModule } from '@ngrx/effects';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepLicenseConfig } from './config/mep-license.config';
import { StoreModule } from '@ngrx/store';
import * as fromCustomer from './+state/customer/customer.reducer';
import { CustomerEffects } from './+state/customer/customer.effects';
import { CustomerFacade } from './+state/customer/customer.facade';
import * as fromLicense from './+state/license/license.reducer';
import { LicenseEffects } from './+state/license/license.effects';
import { LicenseFacade } from './+state/license/license.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromCustomer.CUSTOMER_FEATURE_KEY, fromCustomer.customerReducer),
    EffectsModule.forFeature([CustomerEffects]),
    StoreModule.forFeature(fromLicense.LICENSE_FEATURE_KEY, fromLicense.reducer),
    EffectsModule.forFeature([LicenseEffects])
  ],
  providers: [CustomerFacade, LicenseFacade],
})
export class SharedMepLicenseV3DataAccessModule {
  static forRoot(config: MepLicenseConfig): ModuleWithProviders<SharedMepLicenseV3DataAccessModule> {
    return {
      ngModule: SharedMepLicenseV3DataAccessModule,
      providers: [{ provide: MepLicenseConfig, useValue: config }],
    };
  }
}
