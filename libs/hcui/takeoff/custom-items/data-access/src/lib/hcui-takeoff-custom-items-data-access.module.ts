import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { CustomItemDataSourceBuilderService } from './services/custom-item-datasource-builder.service';
import { CustomItemsConfig } from './config/custom-items.config';
import { CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY, customItemsTakeoffReducer } from './+state/custom-items-takeoff.reducer';
import { CustomItemsTakeoffEffects } from './+state/custom-items-takeoff.effects';
import { clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { EffectsModule } from '@ngrx/effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY, customItemsTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([CustomItemsTakeoffEffects]),
  ],
  providers: [CustomItemDataSourceBuilderService],
})
export class HcuiTakeoffCustomItemsDataAccessModule {
  static forRoot(config: CustomItemsConfig): ModuleWithProviders<HcuiTakeoffCustomItemsDataAccessModule> {
    return {
      ngModule: HcuiTakeoffCustomItemsDataAccessModule,
      providers: [{ provide: CustomItemsConfig, useValue: config }],
    };
  }
}
