import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { initialState as entitlementInitialState, entitlementReducer } from './+state/entitlement.reducer';
import { EntitlementEffects } from './+state/entitlement.effects';
import { CustomersComponent } from './customers/customers.component';
import { DevExtremeModule } from 'devextreme-angular';
import { LicenseErrorsComponent } from './error/license-errors/license-errors.component';
import { MepCustomerComponent } from './mep-customer/mep-customer.component';

@NgModule({
  imports: [
    CommonModule,
    DevExtremeModule,
    StoreModule.forFeature('entitlement', entitlementReducer, { initialState: entitlementInitialState }),
    EffectsModule.forFeature([EntitlementEffects])
  ],
  declarations: [CustomersComponent, LicenseErrorsComponent, MepCustomerComponent],
  exports: [CustomersComponent, MepCustomerComponent]
})
export class LicenseModule {}
