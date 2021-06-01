import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemManagerConfig } from './config/item-manager.config';

import * as fromItemManager from './+state/item-manager.reducer';
import { ItemManagerEffects } from './+state/item-manager.effects';
import { ItemManagerFacade } from './+state/item-manager.facade';
import { ItemManagerService } from './services/item-manager.service';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { FavouritesService } from './services/favourites.service';


@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromItemManager.ITEMMANAGER_FEATURE_KEY, fromItemManager.itemManagerReducer),
    EffectsModule.forFeature([ItemManagerEffects])
  ],
  providers: [ItemManagerFacade, ItemManagerService, FavouritesService]
})
export class HcuiItemManagerDataAccessModule {
  static forRoot(config: ItemManagerConfig): ModuleWithProviders<HcuiItemManagerDataAccessModule> {
    return {
      ngModule: HcuiItemManagerDataAccessModule,
      providers: [{ provide: ItemManagerConfig, useValue: config }]
    };
  }
}
