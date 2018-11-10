import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { configureReducer, initialState as configureInitialState } from './+state/material/configure/configure.reducer';
import { ConfigureEffects } from './+state/material/configure/configure.effects';
import { estimatesReducer, initialStateEst as estimatesInitialState } from './+state/estimates/estimates/estimates.reducer';
import { EstimatesEffects } from './+state/estimates/estimates/estimates.effects';
import { EstimatesConfig } from './config/models/EstimatesConfig';


@NgModule({
  imports: [CommonModule, StoreModule.forFeature('configure', configureReducer,
    { initialState: configureInitialState }),
    StoreModule.forFeature('estimates', estimatesReducer, {
      initialState: estimatesInitialState
    }),
    EffectsModule.forFeature([ConfigureEffects]),
    EffectsModule.forFeature([EstimatesEffects]),
  ]
})
export class PersistModule {
  public static forRoot(config: EstimatesConfig): ModuleWithProviders {
    return {
      ngModule: PersistModule,
      providers: [{
        provide: EstimatesConfig,
        useValue: config
      }
      ]
    }
  }

}