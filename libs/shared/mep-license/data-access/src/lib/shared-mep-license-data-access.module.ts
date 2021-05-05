import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepLicenseConfigService } from './config/mep-license-config-service';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { customerReducer, CUSTOMER_FEATURE_KEY, initialState } from './+state/customer.reducer';
import { initialStateLicense, licenseReducer, LICENSE_FEATURE_KEY } from './+state/license.reducer';
import { CustomerEffects } from './+state/customer.effects';
import { LicenseEffects } from './+state/license.effects';
import { MepLicenseConfig } from './config/mep-license.config';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CUSTOMER_FEATURE_KEY, customerReducer, { initialState: initialState }),
    EffectsModule.forFeature([CustomerEffects]),
    StoreModule.forFeature(LICENSE_FEATURE_KEY, licenseReducer, { initialState: initialStateLicense }),
    EffectsModule.forFeature([LicenseEffects]),
  ],
})
export class SharedMepLicenseDataAccessModule {
  static forRoot(config: MepLicenseConfig): ModuleWithProviders<SharedMepLicenseDataAccessModule> {
    return {
      ngModule: SharedMepLicenseDataAccessModule,
      providers: [{ provide: MepLicenseConfigService, useValue: config }]
    };
  }
}


