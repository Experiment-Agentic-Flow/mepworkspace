import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { REPORTS_FEATURE_KEY, reportsReducer, initialState } from './+state/reports.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ReportsEffects } from './+state/reports.effects';
import { ReportsFacade } from './+state/reports.facade';
import { ReportsService } from './services/reports.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(REPORTS_FEATURE_KEY, reportsReducer, {
      initialState: initialState,
    }),
    EffectsModule.forFeature([ReportsEffects]),
  ],
  providers: [ReportsFacade, ReportsService],
})
export class HcuiSharedReportsDataAccessModule {}
