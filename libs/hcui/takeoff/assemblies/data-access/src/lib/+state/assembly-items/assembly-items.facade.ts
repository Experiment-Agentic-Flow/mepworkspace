import { Injectable } from '@angular/core';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import * as AssemblyItemsAction from './assembly-items.actions';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class AssemblyItemsFacade {
  assemblyItems$: Observable<AssemblyItem[]>;

  constructor(private store: Store<any>) {
    this.assemblyItems$ = this.store.select(AssemblyTakeoffQuery.getAssemblyItems);
  }

  favoriteItemAdded(itemId: string, catalog: string, inEditOrLinkingMode = false) {
    this.store.dispatch(AssemblyItemsAction.assemblyFavoriteItemAdded({ itemId: itemId, catalog: catalog, inEditOrLinkingMode: inEditOrLinkingMode }));
  }

  libraryItemAdded(itemId: string, catalog: string, inEditOrLinkingMode = false) {
    this.store.dispatch(AssemblyItemsAction.assemblyLibraryItemAdded({ itemId: itemId, catalog: catalog, inEditOrLinkingMode: inEditOrLinkingMode }));
  }

  customItemAdded(item: AssemblyItem, inEditOrLinkingMode = false) {
    this.store.dispatch(AssemblyItemsAction.assemblyCustomItemAdded({ item: item, inEditOrLinkingMode: inEditOrLinkingMode }));
  }

  itemFrequencyChanged(assemblyItemId: string, howOften: number) {
    this.store.dispatch(AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: assemblyItemId, frequency: howOften }));
  }

  itemCountChanged(assemblyItemId: string, howMany: number) {
    this.store.dispatch(AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: assemblyItemId, count: howMany }));
  }

  itemMeasureTypeChanged(assemblyItemId: string, measureType: ItemMeasureType) {
    this.store.dispatch(
      AssemblyItemsAction.assemblyItemMeasureTypeChanged({ assemblyItemId: assemblyItemId, measureType: measureType })
    );
  }

  itemDeleted(assemblyItemId: string) {
    this.store.dispatch(AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: assemblyItemId }));
  }
}
