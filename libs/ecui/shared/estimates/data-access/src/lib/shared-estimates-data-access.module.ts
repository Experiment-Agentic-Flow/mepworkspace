import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstimatesConfig } from './config/estimate.config';
import { EstimatesFacade } from './+state/estimates.facade';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { estimatesReducer } from './+state/estimates.reducer';
import { ESTIMATES_FEATURE_KEY, initialEstimatesState } from './+state/estimates-state.interface';
import { EstimatesEffects } from './+state/estimates.effects';
import { EstimateItemsEffects } from './+state/estimate-items/estimate-items.effects';
import { EstimateItemsFacade } from './+state/estimate-items/estimate-items.facade';
import { ESTIMATEITEMS_FEATURE_KEY } from './+state/estimate-items/estimate-items-state.interface';
import { estimateItemsReducer, initialEstimateItemsState } from './+state/estimate-items/estimate-items.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ESTIMATES_FEATURE_KEY, estimatesReducer, { initialState: initialEstimatesState }),
    EffectsModule.forFeature([EstimatesEffects]),
    EffectsModule.forFeature([EstimateItemsEffects]),
    StoreModule.forFeature(ESTIMATEITEMS_FEATURE_KEY, estimateItemsReducer, {
      initialState: initialEstimateItemsState,
    }),
  ],
  providers: [EstimatesFacade, EstimateItemsFacade],
})
export class SharedEstimatesDataAccessModule {
  static forRoot(config: EstimatesConfig): ModuleWithProviders<SharedEstimatesDataAccessModule> {
    return {
      ngModule: SharedEstimatesDataAccessModule,
      providers: [{ provide: EstimatesConfig, useValue: config }],
    };
  }
}
