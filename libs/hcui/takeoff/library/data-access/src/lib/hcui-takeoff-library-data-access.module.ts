import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { LibraryTakeoffPricingEffects } from './+state/library-takeoff-pricing.effects';
import { LibraryTakeoffEffects } from './+state/library-takeoff.effects';
import { libraryTakeoffReducer, LIBRARY_TAKEOFF_FEATURE_KEY } from './+state/library-takeoff.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LIBRARY_TAKEOFF_FEATURE_KEY, libraryTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([LibraryTakeoffEffects, LibraryTakeoffPricingEffects]),
  ],
})
export class HcuiTakeoffLibraryDataAccessModule {}
