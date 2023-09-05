import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import { QuantityTakeoffItem, View } from '@hcworkspace/livecount/quantity-takeoff/model';

/**
 * Ngrx facade for the TakeoffManagerComponent
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class QuantityTakeoffManagerFacade {
  isTakeoffManagerLoaded$ = this.store.select(quantityTakeoffManagerQuery.getTakeoffManagerLoaded);
  selectedRowItem$ = this.store.select(quantityTakeoffManagerQuery.getSelectedRowItem);
  getUpdatedItemType$ = this.store.select(quantityTakeoffManagerQuery.getUpdatedItemType);
  isTakeoffItemDeleted$ = this.store.select(quantityTakeoffManagerQuery.getIsTakeoffItemDeleted);

  gridViews$ = this.store.select(quantityTakeoffManagerQuery.getGridViews);
  selectedViewId$ = this.store.select(quantityTakeoffManagerQuery.getSelectedViewId);
  isGridViewsHasDefaultView$ = this.store.select(quantityTakeoffManagerQuery.getGridViewsHasDefaultView);
  getCurrentGridState$ = this.store.select(quantityTakeoffManagerQuery.getCurrentGridState);
  isGridEdited$ = this.store.select(quantityTakeoffManagerQuery.getIsGridEdited);
  
  async loadView() {
    if (this.store) {
      return await this.store
        .select(quantityTakeoffManagerQuery.getGridState)
        .toPromise();
    }
  }

  constructor(private store: Store<any>, actions$: Actions) {}

  rowSelected(value: QuantityTakeoffItem) {
    this.store.dispatch(quantityTakeoffManagerAction.rowSelected({ value }));
  }

  itemTypeUpdated(value: string) {
    this.store.dispatch(quantityTakeoffManagerAction.itemTypeUpdated({ value }));
  }

  clearItemTypeSelection() {
    this.store.dispatch(quantityTakeoffManagerAction.clearItemType());
  }

  resetIsTakeoffManagerLoaded() {
    this.store.dispatch(quantityTakeoffManagerAction.resetIsTakeoffManagerLoaded());
  }

  deleteQuantityTakeoffItem(itemId: string) {
    this.store.dispatch(quantityTakeoffManagerAction.itemDelete({ itemId }));
  }

  generateDefaultView(gridState: any) {
    this.store.dispatch(quantityTakeoffManagerAction.generateDefaultView({ gridState }));
  }

  setSelectedViewId(viewId: string) {
    this.store.dispatch(quantityTakeoffManagerAction.setSelectedViewId({ viewId }));
  }

  setCurrentGridState(gridState: any) {
    this.store.dispatch(quantityTakeoffManagerAction.setCurrentGridState({ gridState }));
  }

  setGridEdited(edited: boolean) {
    this.store.dispatch(quantityTakeoffManagerAction.setGridEdited({ edited }));
  }
}
