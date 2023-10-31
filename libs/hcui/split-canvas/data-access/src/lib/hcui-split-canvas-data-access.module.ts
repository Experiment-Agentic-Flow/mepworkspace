import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { SPLIT_CANVAS_FEATURE_KEY, splitCanvasReducer, initialState } from './+state/split-canvas.reducer';

@NgModule({
  imports: [CommonModule,
    StoreModule.forFeature(SPLIT_CANVAS_FEATURE_KEY, splitCanvasReducer, {
      initialState: initialState
    }),
  ],
})
export class HcuiSplitCanvasDataAccessModule {}
