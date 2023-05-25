import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as quantityTakeoffManagerQuery from './quantity-takeoff-manager.selectors';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';

/**
 * Ngrx facade for the AddTakeoffItemDetailsComponent
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class QuantityTakeoffManagerFacade {
  selectedRowItem$ = this.store.select(quantityTakeoffManagerQuery.getSelectedRowItem);
  getUpdatedItemType$ = this.store.select(quantityTakeoffManagerQuery.getUpdatedItemType);
  
  constructor(private store: Store<any>, actions$: Actions) { }

  rowSelected(value: QuantityTakeoffItem) {
    this.store.dispatch(quantityTakeoffManagerAction.rowSelected({ value }));
  }

  itemTypeUpdated(value: string) {
    this.store.dispatch(quantityTakeoffManagerAction.itemTypeUpdated({ value }));
  }

  clearItemTypeSelection(){
    this.store.dispatch(quantityTakeoffManagerAction.clearItemType());
  }
}
