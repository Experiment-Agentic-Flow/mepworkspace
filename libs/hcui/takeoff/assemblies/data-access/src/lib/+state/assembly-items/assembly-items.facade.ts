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

  favoriteItemAdded(itemId: string, catalog: string, inEditMode = false) {
    this.store.dispatch(AssemblyItemsAction.assemblyFavoriteItemAdded({ itemId: itemId, catalog: catalog, inEditMode: inEditMode }));
  }

  libraryItemAdded(itemId: string, catalog: string, inEditMode = false) {
    this.store.dispatch(AssemblyItemsAction.assemblyLibraryItemAdded({ itemId: itemId, catalog: catalog, inEditMode: inEditMode }));
  }

  customItemAdded(item: AssemblyItem, inEditMode = false) {
    this.store.dispatch(AssemblyItemsAction.assemblyCustomItemAdded({ item: item, inEditMode: inEditMode }));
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
