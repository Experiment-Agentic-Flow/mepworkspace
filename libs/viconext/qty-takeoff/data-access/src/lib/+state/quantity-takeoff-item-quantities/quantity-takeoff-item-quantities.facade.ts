import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as QuantityTakeoffAction from '../quantity-takeoff.actions';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import * as quantityTakeoffItemQuantitiesQuery from './quantity-takeoff-item-quantities.selectors';

/**
 * Ngrx facade for the AddTakeoffItemDetailsComponent
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class QuantityTakeoffItemQuantitiesFacade {
  takeoffItemQuantitiesCount$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getItemQuantitiesCount);
  takeoffItemQuantitiesWidth$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getItemQuantitiesWidth);
  takeoffItemQuantitiesHeight$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getItemQuantitiesHeight);
  takeoffItemQuantitiesPerimeter$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getItemQuantitiesPerimeter);
  takeoffItemQuantitiesElementSurfaceArea$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getItemQuantitiesElementSurfaceArea);


  constructor(private store: Store<any>, actions$: Actions) { }

  countUpdated(value: number) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemCountUpdated({ value }));
  }

  widthUpdated(value: number) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemWidthUpdated({ value }));
  }

  heightUpdated(value: number) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemHeightUpdated({ value }));
  }

  perimeterUpdated(value: number) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemPerimeterUpdated({ value }));
  }

  elementSurfaceAreaUpdated(value: number) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemElementSurfaceAreaUpdated({ value }));
  }
  clearState() {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.clearState());
  }
}
