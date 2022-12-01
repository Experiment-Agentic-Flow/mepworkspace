import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { sharedTakeoffReducer, SHARED_TAKEOFF_FEATURE_KEY } from './+state/shared-takeoff.reducer';
import { StoreModule } from '@ngrx/store';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SHARED_TAKEOFF_FEATURE_KEY, sharedTakeoffReducer),
  ],
})
export class HcuiTakeoffSharedDataAccessModule {}
