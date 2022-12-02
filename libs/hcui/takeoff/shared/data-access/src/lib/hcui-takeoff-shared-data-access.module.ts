import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { SHARED_TAKEOFF_FEATURE_KEY, reducer, initialState } from './+state/shared-takeoff.reducer';
import { SharedTakeoffFacade } from './+state/shared-takeoff.facade';
import { SharedTakeoffPanelFacade } from './+state/shared-takeoff-panel.facade';
import { EffectsModule } from '@ngrx/effects';
import { SharedTakeoffEffects } from './+state/shared-takeoff.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SHARED_TAKEOFF_FEATURE_KEY, reducer, {
      initialState: initialState
    }),
    EffectsModule.forFeature([SharedTakeoffEffects]),
  ],
  providers: [
    SharedTakeoffFacade, 
    SharedTakeoffPanelFacade
  ],
})
export class HcuiTakeoffSharedDataAccessModule {}
