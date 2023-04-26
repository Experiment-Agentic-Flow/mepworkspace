import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromTakeoffCustomItems from './+state/custom-items.reducer';
import { EffectsModule } from '@ngrx/effects';
import { TakeoffCustomItemsEffects } from './+state/custom-items.effects';
import { CustomItemDataSourceBuilderService } from './services/custom-item-datasource-builder.service';
import { TakeoffCustomItemsFacade } from './+state/custom-items.facade';
import { CustomItemsConfig } from './config/custom-items.config';

@NgModule({
  imports: [CommonModule,

    StoreModule.forFeature(fromTakeoffCustomItems.TAKEOFFCUSTOMITEMS_FEATURE_KEY, fromTakeoffCustomItems.takeoffCustomItemsReducer, {
      initialState: fromTakeoffCustomItems.initialState,
    }),
    EffectsModule.forFeature([TakeoffCustomItemsEffects]),
  ],
  providers: [CustomItemDataSourceBuilderService, TakeoffCustomItemsFacade],
})
export class HcuiTakeoffCustomItemsDataAccessModule {
  static forRoot(config: CustomItemsConfig): ModuleWithProviders<HcuiTakeoffCustomItemsDataAccessModule> {
    return {
      ngModule: HcuiTakeoffCustomItemsDataAccessModule,
      providers: [{ provide: CustomItemsConfig, useValue: config }],
    };
  }
}
