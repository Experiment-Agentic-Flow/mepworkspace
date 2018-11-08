import { RestEstimateService } from './+state/estimates/estimatesservices/rest-estimate.service';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { configureReducer, initialState as configureInitialState } from './+state/material/configure/configure.reducer';
import { ConfigureFacade } from './+state/material/configure/configure.facade';
import { ConfigureEffects } from './+state/material/configure/configure.effects';

import { estimatesReducer, initialStateEst as estimatesInitialState } from './+state/estimates/estimates/estimates.reducer';
import { EstimatesFacade } from './+state/estimates/estimates/estimates.facade';
import { EstimatesEffects } from './+state/estimates/estimates/estimates.effects';

import { RestConfigureService } from './+state/material/configureservices/rest-configure.service';
import { EstimatesConfig } from './config/models/EstimatesConfig';
import { EstimatesConfigService } from './config/services/estimates-config.service';


@NgModule({
  imports: [CommonModule, StoreModule.forFeature('configure', configureReducer,
    { initialState: configureInitialState }),
    StoreModule.forFeature('estimates', estimatesReducer, {
      initialState: estimatesInitialState
    }),
    EffectsModule.forFeature([ConfigureEffects]),
    EffectsModule.forFeature([EstimatesEffects]),
  ],

  providers: [ConfigureFacade, EstimatesFacade] // devnote: dependency injection to allow other libraires to consume it
})
export class PersistModule {
    public static forRoot(config: EstimatesConfig): ModuleWithProviders {
      return {
        ngModule: PersistModule,
        providers: [
          RestConfigureService, RestEstimateService, {
            provide: EstimatesConfig,
            useValue: config
          }
        ]
      }
    }

}