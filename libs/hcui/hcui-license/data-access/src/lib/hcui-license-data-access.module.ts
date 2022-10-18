import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HcuiLicenseConfigService } from './config/hcui-license-config-service';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { customerReducer, CUSTOMER_FEATURE_KEY, initialState } from './+state/customer.reducer';
import { initialStateLicense, licenseReducer, LICENSE_FEATURE_KEY } from './+state/license.reducer';
import { CustomerEffects } from './+state/customer.effects';
import { LicenseEffects } from './+state/license.effects';
import { HcuiLicenseConfig } from './config/hcui-license.config';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CUSTOMER_FEATURE_KEY, customerReducer, { initialState: initialState }),
    EffectsModule.forFeature([CustomerEffects]),
    StoreModule.forFeature(LICENSE_FEATURE_KEY, licenseReducer, { initialState: initialStateLicense }),
    EffectsModule.forFeature([LicenseEffects]),
  ],
})
export class HcuiLicenseDataAccessModule {
  static forRoot(config: HcuiLicenseConfig): ModuleWithProviders<HcuiLicenseDataAccessModule> {
    return {
      ngModule: HcuiLicenseDataAccessModule,
      providers: [{ provide: HcuiLicenseConfigService, useValue: config }],
    };
  }
}
