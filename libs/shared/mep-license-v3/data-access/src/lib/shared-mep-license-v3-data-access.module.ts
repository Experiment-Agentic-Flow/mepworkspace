import { EffectsModule } from '@ngrx/effects';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepLicenseConfig } from './config/mep-license.config';
import { StoreModule } from '@ngrx/store';

@NgModule({
  imports: [
    CommonModule,
    //StoreModule.forFeature(LICENSE_FEATURE_KEY, licenseReducer, { initialState: initialStateLicense }),
    //EffectsModule.forFeature([LicenseEffects]),
  ],
})

export class SharedMepLicenseV3DataAccessModule {
  static forRoot(config: MepLicenseConfig): ModuleWithProviders<SharedMepLicenseV3DataAccessModule> {
    return {
      ngModule: SharedMepLicenseV3DataAccessModule,
      providers: [{ provide: MepLicenseConfig, useValue: config }]
    };
  }
}
