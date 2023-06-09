import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromCable from './+state/cable.reducer';
import { CableEffects } from './+state/cable.effects';
import { CableFacade } from './+state/cable.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromCable.CABLE_FEATURE_KEY, fromCable.cableReducer),
    EffectsModule.forFeature([CableEffects]),
  ],
  providers: [CableFacade],
})
export class ElectricaldomainCableDataAccessModule {}
