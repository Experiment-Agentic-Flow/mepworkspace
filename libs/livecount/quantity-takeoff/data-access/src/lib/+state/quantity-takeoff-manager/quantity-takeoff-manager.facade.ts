import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import {
  QuantityTakeoffItem,
  RestoreTakeoffQuantity,
  UpdateItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';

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
  quantityTakeoffIdsForDeletion$ = this.store.select(quantityTakeoffManagerQuery.getQuantityTakeoffIdsForDeletion);
  getCurrentGridState$ = this.store.select(quantityTakeoffManagerQuery.getCurrentGridState);
  isGridEdited$ = this.store.select(quantityTakeoffManagerQuery.getIsGridEdited);
  objects3DToHighlight$ = this.store.select(quantityTakeoffManagerQuery.getObjects3DToHighlight);
  isQuantityRestored$ = this.store.select(quantityTakeoffManagerQuery.getRestoreQuantityStatus);
  columnOptions$ = this.store.select(quantityTakeoffManagerQuery.getColumnOptions);
  isDrawingSelected$ = this.store.select(quantityTakeoffManagerQuery.getDrawingSelection);
  constructor(
    private store: Store<any>,
    actions$: Actions
  ) {}

  rowSelected(value: QuantityTakeoffItem) {
    this.store.dispatch(quantityTakeoffManagerAction.rowSelected({ value }));
  }

  updateItemType(updateItemTypeRquest: UpdateItemType) {
    this.store.dispatch(quantityTakeoffManagerAction.updateItemType({ updateItemTypeRequest: updateItemTypeRquest }));
  }

  setUpdatedItemType(value: string) {
    this.store.dispatch(quantityTakeoffManagerAction.setUpdatedItemType({ value }));
  }

  clearUpdatedItemType() {
    this.store.dispatch(quantityTakeoffManagerAction.clearUpdatedItemType());
  }

  resetIsTakeoffManagerLoaded() {
    this.store.dispatch(quantityTakeoffManagerAction.resetIsTakeoffManagerLoaded());
  }

  resetQuantityTakeoffIdsAndIsTakeoffItemDeleted() {
    this.store.dispatch(quantityTakeoffManagerAction.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted());
  }

  deleteQuantityTakeoffItem(id: string, deleteItem: boolean) {
    this.store.dispatch(quantityTakeoffManagerAction.itemDelete({ id, deleteItem }));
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

  restoreQuantity(restoreRequest: RestoreTakeoffQuantity) {
    this.store.dispatch(quantityTakeoffManagerAction.restoreQuantity({ restoreRequest: restoreRequest }));
  }

  loadColumnOptions(estimateId: string) {
    this.store.dispatch(quantityTakeoffManagerAction.loadColumnOptions({ estimateId }));
  }
  clearDrawingSelection() {
    this.store.dispatch(quantityTakeoffManagerAction.clearDrawingSelected());
  }
}
