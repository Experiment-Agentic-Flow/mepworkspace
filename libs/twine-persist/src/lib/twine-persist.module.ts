import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  SUMMARIES_FEATURE_KEY,
  initialSummariesState as summariesInitialState,
  summariesReducer
} from './+state/summaries/summaries.reducer';
import { SummariesEffects } from './+state/summaries/summaries.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SUMMARIES_FEATURE_KEY, summariesReducer, { initialState: summariesInitialState }),
    EffectsModule.forFeature([SummariesEffects])
  ]
})
export class TwinePersistModule {}
