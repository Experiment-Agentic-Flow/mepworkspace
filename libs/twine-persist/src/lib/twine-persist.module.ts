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
import {
  SYSTEMWBSES_FEATURE_KEY,
  initialSystemWbsesState as systemwbsesInitialState,
  systemwbsesReducer
} from './+state/systemwbses/systemwbses.reducer';
import { SystemwbsesEffects } from './+state/systemwbses/systemwbses.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SUMMARIES_FEATURE_KEY, summariesReducer, { initialState: summariesInitialState }),
    EffectsModule.forFeature([SummariesEffects]),
    StoreModule.forFeature(SYSTEMWBSES_FEATURE_KEY, systemwbsesReducer, { initialState: systemwbsesInitialState }),
    EffectsModule.forFeature([SystemwbsesEffects])
  ]
})
export class TwinePersistModule {}
