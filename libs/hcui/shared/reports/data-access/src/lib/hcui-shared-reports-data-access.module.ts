import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { REPORTS_FEATURE_KEY, reportsReducer, initialState } from './+state/reports.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ReportsEffects } from './+state/reports.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(REPORTS_FEATURE_KEY, reportsReducer, {
      initialState: initialState,
    }),
    EffectsModule.forFeature([ReportsEffects]),
  ],
  providers: [],
})
export class HcuiShredReportsDataAccessModule {}
