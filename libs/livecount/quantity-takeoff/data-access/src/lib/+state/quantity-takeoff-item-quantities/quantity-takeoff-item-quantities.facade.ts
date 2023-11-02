import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import * as quantityTakeoffItemQuantitiesQuery from './quantity-takeoff-item-quantities.selectors';
import { QuantityAnnotationType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Observable } from 'rxjs';
import * as QuantityTakeoffAction from '../quantity-takeoff.actions';
import { LegacyAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * Ngrx facade for the AddTakeoffItemDetailsComponent
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class QuantityTakeoffItemQuantitiesFacade {
  takeoffItemQuantitiesDetails$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getQuantityTakeoffItemQuantities);

  // updateQuantityTakeoffCount$: Observable<{ quantity: QuantityValue }>;
  // updateQuantityTakeoffWidth$: Observable<{ quantity: QuantityValue }>;
  // updateQuantityTakeoffHeight$: Observable<{ quantity: QuantityValue }>;
  // updateQuantityTakeoffPerimeter$: Observable<{ quantity: QuantityValue }>;
  // updateQuantityTakeoffElementSurfaceArea$: Observable<{ quantity: QuantityValue }>;
  updateTakeoffQuantitiesInfo$: Observable<{ quantityName: string, quantity: QuantityValue }>;

  activeQuantityChanged$ = this.store.select(
    quantityTakeoffItemQuantitiesQuery.getActiveQuantity
  );

  quantityValueCleared$: Observable<{ quantityName: string }>;

  quantitiesResolved$: Observable<{ quantityName: string }>;

  getInActiveQuantityName$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getInActiveQuantityName);
  annotationGroups$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getAnnotationGroups);

  constructor(private store: Store<any>, actions$: Actions) {
    this.quantitiesResolved$ = actions$.pipe(ofType(QuantityTakeoffAction.quantityResolved));
    this.quantityValueCleared$ = actions$.pipe(ofType(quantityTakeoffItemQuantitiesAction.quantityValueCleared))
    // this.updateQuantityTakeoffCount$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffCount));
    // this.updateQuantityTakeoffWidth$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffWidth));
    // this.updateQuantityTakeoffHeight$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffHeight));
    // this.updateQuantityTakeoffPerimeter$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffPerimeter));
    // this.updateQuantityTakeoffElementSurfaceArea$ = actions$.pipe(ofType(QuantityTakeoffAction.updateQuantityTakeoffElementSurfaceArea));
    this.updateTakeoffQuantitiesInfo$ = actions$.pipe(ofType(QuantityTakeoffAction.updateTakeoffQuantitiesInfo));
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

  quantityValueCleared(quantityName: string){
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityValueCleared({quantityName}));
  }

  commitAnnotationGroup(annotationGroup: LegacyAnnotationGroup) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.commitAnnotationGroup({ annotationGroup }));
  }

  clearCommittedAnnotationGroup(annotationGroupId: string) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.clearCommittedAnnotationGroup({ annotationGroupId }));
  }
}
