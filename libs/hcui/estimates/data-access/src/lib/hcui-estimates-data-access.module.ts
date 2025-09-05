import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedEstimatesDataAccessModule } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { HcuiEstimatesEffects } from './+state/estimates.effects';
import { HcuiEstimatesFacade } from './+state/estimates.facade';
import { ESTIMATES_FEATURE_KEY, hcuiInitialState, reducer } from './+state/estimates.reducer';
import { SignalREffects } from 'ngrx-signalr-core';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiEstimatesApiService } from './api-services/hcui-estimates-api.service';

@NgModule({
  imports: [
    CommonModule,
    SharedEstimatesDataAccessModule,
    StoreModule.forFeature(ESTIMATES_FEATURE_KEY, reducer, { initialState: hcuiInitialState }),
    EffectsModule.forFeature([HcuiEstimatesEffects, SignalREffects]),
  ],
  providers: [
    HcuiEstimatesFacade,
    { provide: HcuiEstimatesApi, useExisting: HcuiEstimatesApiService }
  ],
  exports: [SharedEstimatesDataAccessModule],
})
export class HcuiEstimatesDataAccessModule {

}
