import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { ItemManagerPartialState } from './item-manager.reducer';
import * as ItemManagerActions from './item-manager.actions';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class ItemManagerEffects {
  constructor(private actions$: Actions<ItemManagerActions.ItemManagerActionsUnion>, private dataPersistence: DataPersistence<ItemManagerPartialState>, 
    private translocoService: TranslocoService) {}

  @Effect() loadManagedItems$ = this.dataPersistence.fetch(ItemManagerActions.loadManagedItems.type, {
    run: (action: any, state: ItemManagerPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return ItemManagerActions.managedItemsLoadSuccess([])
    },
    onError: (_: any, error) => {
      return ItemManagerActions.managedItemsLoadError(this.translocoService.translateObject('itemManager.loadError'));
    }

  });


}
