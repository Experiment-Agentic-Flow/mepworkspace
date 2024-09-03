import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import { QuantityTakeoffItem,ResetTakeoffQuantity } from '@hcworkspace/livecount/quantity-takeoff/model';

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
  getCurrentGridState$ = this.store.select(quantityTakeoffManagerQuery.getCurrentGridState);
  isGridEdited$ = this.store.select(quantityTakeoffManagerQuery.getIsGridEdited);
  objects3DToHighlight$ = this.store.select(quantityTakeoffManagerQuery.getObjects3DToHighlight);
  isQuantityReset$ = this.store.select(quantityTakeoffManagerQuery.getResetQuantityStatus);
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

  deleteQuantityTakeoffItem(takeoffItem: QuantityTakeoffItem) {
    this.store.dispatch(quantityTakeoffManagerAction.itemDelete({ takeoffItem }));
  }

  setCurrentGridState(gridState: any) {
    this.store.dispatch(quantityTakeoffManagerAction.setCurrentGridState({ gridState }));
  }

  setGridEdited(edited: boolean) {
    this.store.dispatch(quantityTakeoffManagerAction.setGridEdited({ edited }));
  }

  set3DObjectsToHighlight(value: number[]) {
    this.store.dispatch(quantityTakeoffManagerAction.set3DObjectsToHighlight({ value }));
  }

  clear3DObjectsToHighlight() {
    this.store.dispatch(quantityTakeoffManagerAction.clear3DObjectsToHighlight());
  }

  resetQuantity(resetRequest:ResetTakeoffQuantity) {
    this.store.dispatch(quantityTakeoffManagerAction.resetQuantity({ resetRequest }));
  }
}
