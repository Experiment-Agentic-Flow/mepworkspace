import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { LivecountJobsEffects } from './+state/jobs.effects';
import { jobsReducer, JOBS_FEATURE_KEY } from './+state/jobs.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(JOBS_FEATURE_KEY, jobsReducer),
    EffectsModule.forFeature([LivecountJobsEffects]),
  ],
})
export class LivecountJobsDataAccessModule {}
