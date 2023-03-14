import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromJobAnalysis from './+state/job-analysis.reducer';
import { JobAnalysisEffects } from './+state/job-analysis.effects';
import { JobAnalysisFacade } from './+state/job-analysis.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromJobAnalysis.JOB_ANALYSIS_FEATURE_KEY, fromJobAnalysis.jobAnalysisReducer),
    EffectsModule.forFeature([JobAnalysisEffects]),
  ],
  providers: [JobAnalysisFacade],
})
export class SxuiJobAnalysisDataAccessModule {}
