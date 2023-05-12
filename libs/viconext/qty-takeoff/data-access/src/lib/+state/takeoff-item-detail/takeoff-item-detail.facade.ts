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
  takeoffItemDetails$: Observable<TakeoffItemDetails>;
  updateTakeoffItemDescription$: Observable<{ value: string }>;
  updateTakeoffItemType$: Observable<{ value: string }>;

  constructor(private store: Store<any>, actions$: Actions) {
    this.takeoffItemDetails$ = this.store.select(TakeoffItemDetailQuery.getTakeoffItemDetails);
    this.updateTakeoffItemDescription$ = actions$.pipe(ofType(TakeoffAction.updateTakeoffItemDescription));
    this.updateTakeoffItemType$ = actions$.pipe(ofType(TakeoffAction.updateTakeoffItemType));
  }

  descriptionUpdated(value: string) {
    this.store.dispatch(TakeoffItemDetailsAction.takeoffItemDescriptionUpdated({ value }));
  }

  itemTypeUpdated(value: string) {
    this.store.dispatch(TakeoffItemDetailsAction.takeoffItemTypeUpdated({ value }));
  }
}
