import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { QuantityTakeoffSignalREffects } from './+state/quantity-takeoff-signalr.effects';

@NgModule({
  imports: [EffectsModule.forFeature([QuantityTakeoffSignalREffects])],
})
export class QuantityTakeoffSignalRDataAccessModule {}
