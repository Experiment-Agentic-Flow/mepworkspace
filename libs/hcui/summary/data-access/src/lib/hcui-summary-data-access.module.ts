import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { summaryReducer, SUMMARY_FEATURE_KEY, initialState } from './+state/summary.reducer';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SummaryEffects } from './+state/summary.effects';
import { SummaryDataAccessConfig } from './config/summary.config';
import { AspNetOptionsService } from './services/aspnet-options.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SUMMARY_FEATURE_KEY, summaryReducer, { initialState }),
    EffectsModule.forFeature([SummaryEffects]),
  ]
})
export class HcuiSummaryDataAccessModule {
  static forRoot(config: SummaryDataAccessConfig): ModuleWithProviders<HcuiSummaryDataAccessModule> {
    return {
      ngModule: HcuiSummaryDataAccessModule,
      providers: [{ provide: SummaryDataAccessConfig, useValue: config }, AspNetOptionsService]
    };
  }
}
