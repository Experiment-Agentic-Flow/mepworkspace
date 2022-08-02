import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EcuiEstimatesConfig } from './config/estimate.config';
import { EcuiEstimatesFacade } from './+state/estimates.facade';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { estimatesReducer, ESTIMATES_FEATURE_KEY, initialEstimatesState } from './+state/estimates.reducer';
import { EstimatesEffects } from './+state/estimates.effects';
import { EstimateItemsEffects } from './+state/estimate-items/estimate-items.effects';
import { EstimateItemsFacade } from './+state/estimate-items/estimate-items.facade';
import {
  ESTIMATEITEMS_FEATURE_KEY,
  estimateItemsReducer,
  initialEstimateItemsState
} from './+state/estimate-items/estimate-items.reducer';

@NgModule({
  imports: [CommonModule,
    StoreModule.forFeature(ESTIMATES_FEATURE_KEY, estimatesReducer, { initialState: initialEstimatesState }),
    EffectsModule.forFeature([EstimatesEffects]),
    EffectsModule.forFeature([EstimateItemsEffects]),
    StoreModule.forFeature(ESTIMATEITEMS_FEATURE_KEY, estimateItemsReducer, {
      initialState: initialEstimateItemsState
    })
  ],
  providers: [EcuiEstimatesFacade, EstimateItemsFacade ]
})
export class TwineuiEstimatesDataAccessModule {
  static forRoot(config: EcuiEstimatesConfig): ModuleWithProviders<TwineuiEstimatesDataAccessModule> {
    return {
      ngModule: TwineuiEstimatesDataAccessModule,
      providers: [{ provide: EcuiEstimatesConfig, useValue: config }]
    };
  }
}
