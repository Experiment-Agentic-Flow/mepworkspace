import { RestLicenseService } from './services/rest-license.service';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  initialState as customerInitialState,
  customerReducer
} from './+state/customer.reducer';
import { CustomerEffects } from './+state/customer.effects';
import { CustomerFacade } from './+state/customer.facade';
import { initialState as entitlementInitialState, entitlementReducer } from './+state/entitlement.reducer';
import { EntitlementEffects } from './+state/entitlement.effects';
import { EntitlementFacade } from './+state/entitlement.facade';
import { initialState as licenseInitialState, licenseReducer } from './+state/license.reducer';
import { LicenseEffects } from './+state/license.effects';
import { LicenseFacade } from './+state/license.facade';
import { CustomersComponent } from './customers/customers.component';
import { DevExtremeModule } from 'devextreme-angular';
import { LicenseConfig } from './config/models/LicenseConfig';
import { LicenseConfigService } from './config/services/license-config.service';

@NgModule({
  imports: [
    CommonModule,
    DevExtremeModule,
    StoreModule.forFeature('customer', customerReducer, {
      initialState: customerInitialState
    }),
    EffectsModule.forFeature([CustomerEffects]),
    StoreModule.forFeature('entitlement', entitlementReducer, { initialState: entitlementInitialState }),
    EffectsModule.forFeature([EntitlementEffects]),
    StoreModule.forFeature('license', licenseReducer, { initialState: licenseInitialState }),
    EffectsModule.forFeature([LicenseEffects])
  ],
  providers: [CustomerFacade, EntitlementFacade, LicenseFacade],
  declarations: [CustomersComponent],
  exports: [CustomersComponent]
})
export class LicenseModule {

  public static forRoot(config: LicenseConfig): ModuleWithProviders {
    return {
      ngModule: LicenseModule,
      providers: [
        RestLicenseService, {
          provide: LicenseConfigService,
          useValue: config
        }
      ]
    }
  }
}
