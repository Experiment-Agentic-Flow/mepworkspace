import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { LibraryTakeoffEffects } from './+state/library-takeoff.effects';
import { libraryTakeoffReducer, LIBRARY_TAKEOFF_FEATURE_KEY } from './+state/library-takeoff.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LIBRARY_TAKEOFF_FEATURE_KEY, libraryTakeoffReducer),
    EffectsModule.forFeature([LibraryTakeoffEffects]),
  ],
})
export class HcuiTakeoffLibraryDataAccessModule {}
