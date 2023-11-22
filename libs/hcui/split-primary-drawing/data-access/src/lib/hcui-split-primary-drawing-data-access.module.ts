import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { SPLIT_PRIMARY_DRAWING_FEATURE_KEY, primaryDrawingReducer, initialState } from './+state/split-primary-drawing.reducer';
import { EffectsModule } from '@ngrx/effects';
import { SplitPrimaryDrawingBroadcastEffects } from './+state/split-primary-drawing-broadcast.effects';

@NgModule({
  imports: [CommonModule,
    StoreModule.forFeature(SPLIT_PRIMARY_DRAWING_FEATURE_KEY, primaryDrawingReducer, {
      initialState: initialState
    }),
    EffectsModule.forFeature([SplitPrimaryDrawingBroadcastEffects]),
  ],
})
export class HcuiSplitPrimaryDrawingDataAccessModule {}
