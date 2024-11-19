import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { REPORTS_FEATURE_KEY, reportsReducer, initialState } from './+state/reports.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ReportsEffects } from './+state/reports.effects';
import { ReportsFacade } from './+state/reports.facade';
import { ReportsService } from './services/reports.service';
import { ReportsApiService } from './api-services/reports-api.service';
import { ReportsApi } from '@hcworkspace/hcui/shared/reports/api';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(REPORTS_FEATURE_KEY, reportsReducer, {
      initialState: initialState,
    }),
    EffectsModule.forFeature([ReportsEffects]),
  ],
  providers: [ReportsFacade, ReportsService, { provide: ReportsApi, useExisting: ReportsApiService }],
})
export class HcuiSharedReportsDataAccessModule {}
