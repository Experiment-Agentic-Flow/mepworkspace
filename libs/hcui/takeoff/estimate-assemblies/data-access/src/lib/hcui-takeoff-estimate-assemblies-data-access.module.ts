import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { HcuiTakeoffCoreDataAccessModule, clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { EstimateAssembliesTakeoffEffects } from './+state/estimate-assemblies-takeoff.effects';
import { ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY, estimateAssembliesTakeoffReducer } from './+state/estimate-assemblies-takeoff.reducer';
import { EstimateAssembliesDataSourceBuilderService } from './services/estimate-assemblies-datasource-builder.service';
import { featureScopeFactory } from './transloco.scope';
import { HcuiTakeoffEstimateDataAccessModule } from '@hcworkspace/takeoff/estimate/data-access';
import { HcuiTakeoffAssembliesDataAccessModule } from '@hcworkspace/hcui/takeoff/assemblies/data-access';


@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY, estimateAssembliesTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([EstimateAssembliesTakeoffEffects]),
    HcuiTakeoffEstimateDataAccessModule,
    HcuiTakeoffAssembliesDataAccessModule,
    HcuiTakeoffCoreDataAccessModule,
  ],
  declarations: [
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
}
