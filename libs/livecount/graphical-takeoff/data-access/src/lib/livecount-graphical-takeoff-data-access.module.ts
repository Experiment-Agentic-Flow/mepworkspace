import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromGraphicalTakeoff from './+state/graphical-takeoff.reducer';
import { GraphicalTakeoffEffects } from './+state/graphical-takeoff.effects';
import { GraphicalTakeoffFacade } from './+state/graphical-takeoff.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromGraphicalTakeoff.GRAPHICAL_TAKEOFF_FEATURE_KEY, fromGraphicalTakeoff.reducer),
    EffectsModule.forFeature([GraphicalTakeoffEffects]),
  ],
  providers: [GraphicalTakeoffFacade],
})
export class LivecountGraphicalTakeoffDataAccessModule {}
