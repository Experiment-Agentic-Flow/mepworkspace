import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { CustomerEffects } from './+state/customer/customer.effects';
import { CustomerFacade } from './+state/customer/customer.facade';
import * as fromCustomer from './+state/customer/customer.reducer';
import { LicenseEffects } from './+state/license/license.effects';
import { LicenseFacade } from './+state/license/license.facade';
import * as fromLicense from './+state/license/license.reducer';
import { MepLicenseConfig } from './config/mep-license.config';
import { LicenseApiService } from './api-services/license-api.service';
import { CustomerApi, LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { CustomerApiService } from './api-services/customer-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromCustomer.CUSTOMER_FEATURE_KEY, fromCustomer.customerReducer),
    EffectsModule.forFeature([CustomerEffects]),
    StoreModule.forFeature(fromLicense.LICENSE_FEATURE_KEY, fromLicense.reducer),
    EffectsModule.forFeature([LicenseEffects]),
  ],
  providers: [CustomerFacade, LicenseFacade],
})
export class SharedMepLicenseDataAccessModule {
  static forRoot(config: MepLicenseConfig): ModuleWithProviders<SharedMepLicenseDataAccessModule> {
    return {
      ngModule: SharedMepLicenseDataAccessModule,
      providers: [
        { provide: MepLicenseConfig, useValue: config },
        { provide: LicenseApi, useExisting: LicenseApiService },
        { provide: CustomerApi, useExisting: CustomerApiService },
      ],
    };
  }
}
