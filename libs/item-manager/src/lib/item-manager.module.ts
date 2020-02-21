import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromItemManager from './+state/item-manager/item-manager.reducer';
import { ItemManagerEffects } from './+state/item-manager/item-manager.effects';
import { ItemManagerFacade } from './+state/item-manager/item-manager.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromItemManager.ITEMMANAGER_FEATURE_KEY, fromItemManager.itemManagerReducer),
    EffectsModule.forFeature([ItemManagerEffects])
  ],
  providers: [ItemManagerFacade]
})
export class ItemManagerModule {}
