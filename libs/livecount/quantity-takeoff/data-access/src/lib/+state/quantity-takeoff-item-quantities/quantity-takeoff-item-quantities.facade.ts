import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import * as quantityTakeoffItemQuantitiesQuery from './quantity-takeoff-item-quantities.selectors';
import { QuantityAnnotationType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Observable } from 'rxjs';
import * as QuantityTakeoffAction from '../quantity-takeoff.actions';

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
  takeoffItemQuantitiesDetails$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getQuantityTakeoffItemQuantities);

  updateQuantityTakeoffCount$: Observable<{ quantity: QuantityValue }>;
  updateQuantityTakeoffWidth$: Observable<{ quantity: QuantityValue }>;
  updateQuantityTakeoffHeight$: Observable<{ quantity: QuantityValue }>;
  updateQuantityTakeoffPerimeter$: Observable<{ quantity: QuantityValue }>;
  updateQuantityTakeoffElementSurfaceArea$: Observable<{ quantity: QuantityValue }>;

  activeQuantityChanged$ = this.store.select(
    quantityTakeoffItemQuantitiesQuery.getActiveQuantity
  );

  quantitiesResolved$: Observable<{ quantityName: string }>;

  getInActiveQuantityName$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getInActiveQuantityName);

  constructor(private store: Store<any>, actions$: Actions) {
    this.quantitiesResolved$ = actions$.pipe(ofType(QuantityTakeoffAction.quantityResolved));
    this.updateQuantityTakeoffCount$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffCount));
    this.updateQuantityTakeoffWidth$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffWidth));
    this.updateQuantityTakeoffHeight$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffHeight));
    this.updateQuantityTakeoffPerimeter$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffPerimeter));
    this.updateQuantityTakeoffElementSurfaceArea$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffElementSurfaceArea));
   }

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

  quantityValueUpdated(quantity: string, value: QuantityValue){
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityValueUpdated({quantity, value}));
  }

  clearState() {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.clearState());
  }
  
  setActiveQuantity(name: string, annotationType: QuantityAnnotationType) {
    this.store.dispatch(
      quantityTakeoffItemQuantitiesAction.setActiveQuantity({ quantity: { name, annotationType } })
    );
  }

  resetQuantityValueByAnnotationId(annotationId: string) {
    this.store.dispatch(
      quantityTakeoffItemQuantitiesAction.resetQuantityValueByAnnotationId({ annotationId })
    );
  }
}
