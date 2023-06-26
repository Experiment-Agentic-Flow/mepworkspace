import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { HcuiTakeoffEstimateModelModule } from '@hcworkspace/takeoff/estimate/model';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { CustomItemsTakeoffCalculationEffects } from './+state/custom-items-takeoff-calculation.effects';
import { CustomItemsTakeoffEffects } from './+state/custom-items-takeoff.effects';
import { CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY, customItemsTakeoffReducer } from './+state/custom-items-takeoff.reducer';
import { CustomItemsConfig } from './config/custom-items.config';
import { CustomItemDataSourceBuilderService } from './services/custom-item-datasource-builder.service';
import { featureScopeLoader, scopeName } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    HcuiTakeoffEstimateModelModule,
    EstimateModelsModule,
    StoreModule.forFeature(CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY, customItemsTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([CustomItemsTakeoffEffects, CustomItemsTakeoffCalculationEffects]),
  ],
  providers: [
    CustomItemDataSourceBuilderService,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class HcuiTakeoffCustomItemsDataAccessModule {
  static forRoot(config: CustomItemsConfig): ModuleWithProviders<HcuiTakeoffCustomItemsDataAccessModule> {
    return {
      ngModule: HcuiTakeoffCustomItemsDataAccessModule,
      providers: [{ provide: CustomItemsConfig, useValue: config }],
    };
  }
}
