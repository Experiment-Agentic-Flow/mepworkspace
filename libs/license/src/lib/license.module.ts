import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  initialState as customerInitialState,
  customerReducer
} from './+state/customer.reducer';
import { CustomerEffects } from './+state/customer.effects';
import { CustomerFacade } from './+state/customer.facade';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature('customer', customerReducer, {
      initialState: customerInitialState
    }),
    EffectsModule.forFeature([CustomerEffects])
  ],
  providers: [CustomerFacade]
})
export class LicenseModule {}
