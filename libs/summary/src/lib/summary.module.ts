import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { SUMMARY_FEATURE_KEY, initialState as summaryInitialState, summaryReducer } from './+state/summary.reducer';
import { SummaryEffects } from './+state/summary.effects';
import { SummaryFacade } from './+state/summary.facade';

export const summaryRoutes: Route[] = [];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    StoreModule.forFeature(SUMMARY_FEATURE_KEY, summaryReducer, { initialState: summaryInitialState }),
    EffectsModule.forFeature([SummaryEffects])
  ],
  providers: [SummaryFacade]
})
export class SummaryModule {}
