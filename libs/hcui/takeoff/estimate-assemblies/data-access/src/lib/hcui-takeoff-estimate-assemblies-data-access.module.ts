import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/core/data-access';
import { HcuiTakeoffEstimateModelModule } from '@hcworkspace/takeoff/estimate/model';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { EstimateAssembliesTakeoffEffects } from './+state/estimate-assemblies-takeoff.effects';
import { ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY, estimateAssembliesTakeoffReducer } from './+state/estimate-assemblies-takeoff.reducer';
import { EstimateAssembliesConfig } from './config/estimate-assemblies.config';
import { EstimateAssembliesDataSourceBuilderService } from './services/estimate-assemblies-datasource-builder.service';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    HcuiTakeoffEstimateModelModule,
    EstimateModelsModule,
    StoreModule.forFeature(ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY, estimateAssembliesTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([EstimateAssembliesTakeoffEffects]),
  ],
  providers: [
    EstimateAssembliesDataSourceBuilderService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiTakeoffEstimateAssembliesDataAccessModule {
  static forRoot(config: EstimateAssembliesConfig): ModuleWithProviders<HcuiTakeoffEstimateAssembliesDataAccessModule> {
    return {
      ngModule: HcuiTakeoffEstimateAssembliesDataAccessModule,
      providers: [{ provide: EstimateAssembliesConfig, useValue: config }],
    };
  }
}
