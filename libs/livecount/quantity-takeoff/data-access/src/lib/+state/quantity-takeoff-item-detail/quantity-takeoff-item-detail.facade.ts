import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as QuantityTakeoffAction from '../quantity-takeoff.actions';
import * as quantityTakeoffItemDetailsAction from './quantity-takeoff-item-detail.actions';
import * as quantityTakeoffItemDetailQuery from './quantity-takeoff-item-detail.selectors';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

/**
 * Ngrx facade for the AddTakeoffItemDetailsComponent
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class QuantityTakeoffItemDetailsFacade {
  quantityTakeoffItemDetails$ = this.store.select(quantityTakeoffItemDetailQuery.getQuantityTakeoffItemDetails);
  takeoffItemDescription$ = this.store.select(quantityTakeoffItemDetailQuery.getItemDescription);
  takeoffItemTypeUpdated$ = this.store.select(quantityTakeoffItemDetailQuery.getItemType);
  isItemDescriptionUniqueError$ = this.store.select(quantityTakeoffItemDetailQuery.getIsItemDescriptionUniqueError);

  constructor(private store: Store<any>, actions$: Actions) { }

  descriptionUpdated(value: string) {
    this.store.dispatch(quantityTakeoffItemDetailsAction.quantityTakeoffItemDescriptionUpdated({ value }));
  }

  itemTypeUpdated(value: QuantityTakeoffItemType) {
    this.store.dispatch(quantityTakeoffItemDetailsAction.quantityTakeoffItemTypeUpdated({ value }));
  }

  setIsItemDescriptionUniqueError(isError: boolean) {
    this.store.dispatch(quantityTakeoffItemDetailsAction.setIsItemDescriptionUniqueError({ isError }));
  }
  
  clearItemDetails() {
    this.store.dispatch(quantityTakeoffItemDetailsAction.clearItemDetails());
  }
}
