import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { SPLIT_PRIMARY_DRAWING_FEATURE_KEY, primaryDrawingReducer, initialState } from './+state/split-primary-drawing.reducer';

@NgModule({
  imports: [CommonModule,
    StoreModule.forFeature(SPLIT_PRIMARY_DRAWING_FEATURE_KEY, primaryDrawingReducer, {
      initialState: initialState
    }),
  ],
})
export class HcuiSplitPrimaryDrawingDataAccessModule {}
