import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import * as quantityTakeoffItemQuantitiesQuery from './quantity-takeoff-item-quantities.selectors';
import { QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';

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

  countUpdated(value: QuantityValue) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemCountUpdated({ value }));
  }

  widthUpdated(value: QuantityValue) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemWidthUpdated({ value }));
  }

  heightUpdated(value: QuantityValue) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemHeightUpdated({ value }));
  }

  perimeterUpdated(value: QuantityValue) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemPerimeterUpdated({ value }));
  }

  elementSurfaceAreaUpdated(value: QuantityValue) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemElementSurfaceAreaUpdated({ value }));
  }
  clearState() {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.clearState());
  }
}
