import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffAction from '../takeoff.actions';
import * as TakeoffItemDetailsAction from './takeoff-item-detail.actions';
import { TakeoffItemDetails } from '@hcworkspace/viconext/qty-takeoff/model';
import * as TakeoffItemDetailQuery from './takeoff-item-detail.selectors';

/**
 * Ngrx facade for the AddTakeoffItemDetailsComponent
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class TakeoffItemDetailsFacade {
  takeoffItemDetails$= this.store.select(TakeoffItemDetailQuery.getTakeoffItemDetails);
  updatedTakeoffItemDescription$ = this.store.select(TakeoffItemDetailQuery.getItemDescription);
  updatedTakeoffItemType$: Observable<{ value: string }>;
  isItemDescriptionUniqueError$ = this.store.select(TakeoffItemDetailQuery.getIsItemDescriptionUniqueError);

  constructor(private store: Store<any>, actions$: Actions) {
    this.updatedTakeoffItemType$ = actions$.pipe(ofType(TakeoffAction.updateTakeoffItemType));
  }

  descriptionUpdated(value: string) {
    this.store.dispatch(TakeoffItemDetailsAction.takeoffItemDescriptionUpdated({ value }));
  }

  itemTypeUpdated(value: string) {
    this.store.dispatch(TakeoffItemDetailsAction.takeoffItemTypeUpdated({ value }));
  }

  setIsLineItemDescriptionUniqueError(isError: boolean) {
    this.store.dispatch(TakeoffItemDetailsAction.setIsItemDescriptionUniqueError({ isError }));
  }
}
