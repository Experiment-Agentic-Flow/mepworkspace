import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReportsApi } from '@hcworkspace/hcui/shared/reports/api';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { ReportsEffects } from './+state/reports.effects';
import { ReportsFacade } from './+state/reports.facade';
import { initialState, REPORTS_FEATURE_KEY, reportsReducer } from './+state/reports.reducer';
import { ReportsApiService } from './api-services/reports-api.service';
import { ReportsService } from './services/reports.service';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(REPORTS_FEATURE_KEY, reportsReducer, {
      initialState: initialState,
    }),
    EffectsModule.forFeature([ReportsEffects]),
  ],
  providers: [
    ReportsFacade,
    ReportsService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: ReportsApi, useExisting: ReportsApiService },
  ],
})
export class HcuiSharedReportsDataAccessModule {}
