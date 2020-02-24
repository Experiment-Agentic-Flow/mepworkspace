import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromItemManager from './+state/item-manager/item-manager.reducer';
import { ItemManagerEffects } from './+state/item-manager/item-manager.effects';
import { ItemManagerFacade } from './+state/item-manager/item-manager.facade';
import { ItemManagerComponent } from './containers/item-manager/item-manager.component';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromItemManager.ITEMMANAGER_FEATURE_KEY, fromItemManager.itemManagerReducer),
    EffectsModule.forFeature([ItemManagerEffects])
  ],
  providers: [ItemManagerFacade],
  declarations: [ItemManagerComponent]
})
export class ItemManagerModule {}
