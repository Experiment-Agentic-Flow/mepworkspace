import { Injectable } from '@angular/core';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import * as AssemblyItemsAction from './assembly-items.actions';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class AssemblyItemsFacade {
  assemblyItems$: Observable<AssemblyItem[]>;

  constructor(private store: Store<any>) {
    this.assemblyItems$ = this.store.select(AssemblyTakeoffQuery.getAssemblyItems);
  }

  favoriteItemAdded(itemId: string, catalog: string) {
    this.store.dispatch(AssemblyItemsAction.assemblyFavoriteItemAdded({ itemId: itemId, catalog: catalog }));
  }

  libraryItemAdded(itemId: string, catalog: string) {
    this.store.dispatch(AssemblyItemsAction.assemblyLibraryItemAdded({ itemId: itemId, catalog: catalog }));
  }

  customItemAdded(item: AssemblyItem) {
    this.store.dispatch(AssemblyItemsAction.assemblyCustomItemAdded({ item: item }));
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

  itemCalculationBaseChanged(assemblyItemId: string, calculationBase: CalculationBaseType) {
    this.store.dispatch(
      AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: assemblyItemId, calculationBase: calculationBase })
    );
  }

  itemDeleted(assemblyItemId: string) {
    this.store.dispatch(AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: assemblyItemId }));
  }

  assemblyItemsEnhancementsLoaded(assemblyItemsEnhancementsEnabled: boolean) {
    this.store.dispatch(AssemblyItemsAction.assemblyItemsEnhancementsLoaded({ assemblyItemsEnhancementsEnabled: assemblyItemsEnhancementsEnabled }));
  }
}
