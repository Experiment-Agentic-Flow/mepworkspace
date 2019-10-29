import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { IpaddressEffects } from './+state/ipaddress.effects';
import * as fromIpaddress from './+state/ipaddress.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromIpaddress.IPADDRESS_FEATURE_KEY, fromIpaddress.ipAddressReducer, {
      initialState: fromIpaddress.initialState
    }),
    EffectsModule.forFeature([IpaddressEffects])
  ]
})
export class IpaddressModule {}
