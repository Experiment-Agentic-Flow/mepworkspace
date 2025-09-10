import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { CustomItemsTakeoffCalculationEffects } from './+state/custom-items-takeoff-calculation.effects';
import { CustomItemsTakeoffEffects } from './+state/custom-items-takeoff.effects';
import { CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY, customItemsTakeoffReducer } from './+state/custom-items-takeoff.reducer';
import { CustomItemDataSourceBuilderService } from './services/custom-item-datasource-builder.service';
import { featureScopeFactory } from './transloco.scope';
import { CustomItemsTakeoffApi } from '@hcworkspace/takeoff/custom-items/api';
import { CustomItemsTakeoffApiService } from './api-service/custom-items-takeoff-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY, customItemsTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([CustomItemsTakeoffEffects, CustomItemsTakeoffCalculationEffects]),
  ],
  providers: [
    CustomItemDataSourceBuilderService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: CustomItemsTakeoffApi, useExisting: CustomItemsTakeoffApiService }
  ],
})
export class HcuiTakeoffCustomItemsDataAccessModule {
  
}
