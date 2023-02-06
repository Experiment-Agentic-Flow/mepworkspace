import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { HcuiTakeoffLibraryDataAccessModule } from '@hcworkspace/hcui/takeoff/library/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SharedTakeoffEffects } from './+state/shared-takeoff.effects';
import { SharedTakeoffFacade } from './+state/shared-takeoff.facade';
import { sharedTakeoffReducer, SHARED_TAKEOFF_FEATURE_KEY } from './+state/shared-takeoff.reducer';
import { TakeoffPanelFacade } from './+state/takeoff-panel.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SHARED_TAKEOFF_FEATURE_KEY, sharedTakeoffReducer),
    EffectsModule.forFeature([SharedTakeoffEffects]),
    HcuiTakeoffLibraryDataAccessModule,
  ],
  providers: [SharedTakeoffFacade, TakeoffPanelFacade],
})
export class HcuiTakeoffSharedDataAccessModule {}
