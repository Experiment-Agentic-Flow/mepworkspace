import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSharedGraphicalTakeoff from './+state/shared-graphical-takeoff.reducer';
import { SharedGraphicalTakeoffEffects } from './+state/shared-graphical-takeoff.effects';
import { SharedGraphicalTakeoffFacade } from './+state/shared-graphical-takeoff.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSharedGraphicalTakeoff.SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY,
      fromSharedGraphicalTakeoff.sharedGraphicalTakeoffReducer
    ),
    EffectsModule.forFeature([SharedGraphicalTakeoffEffects]),
  ],
  providers: [SharedGraphicalTakeoffFacade],
})
export class SharedEstimatingGraphicalTakeoffDataAccessModule {}
