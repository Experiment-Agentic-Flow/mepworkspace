import { Injectable } from '@angular/core';
import { QuantityAnnotationType, PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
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
  takeoffItemQuantitiesDetails$ = this.store.select(
    quantityTakeoffItemQuantitiesQuery.getQuantityTakeoffItemQuantities
  );

  updateTakeoffQuantity$: Observable<{ quantityName: string; quantity: PropertyDetail }>;

  activeQuantityChanged$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getActiveQuantity);

  quantityValueCleared$: Observable<{ quantityName: string }>;
  quantitiesResolved$: Observable<{ quantityName: string }>;
  getInActiveQuantityName$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getInActiveQuantityName);
  annotationGroups$ = this.store.select(quantityTakeoffItemQuantitiesQuery.getAnnotationGroups);
  removeCommittedAnnotationGroup$: Observable<{ annotationGroupId: string }>;

  constructor(
    private store: Store<any>,
    actions$: Actions
  ) {
    this.quantitiesResolved$ = actions$.pipe(ofType(QuantityTakeoffAction.quantityResolved));
    this.quantityValueCleared$ = actions$.pipe(ofType(quantityTakeoffItemQuantitiesAction.quantityValueCleared));
    this.updateTakeoffQuantity$ = actions$.pipe(ofType(QuantityTakeoffAction.updateTakeoffQuantity));
    this.removeCommittedAnnotationGroup$ = actions$.pipe(ofType(quantityTakeoffItemQuantitiesAction.removeCommittedAnnotationGroup))
  }

  quantityValueUpdated(quantity: string, value: PropertyDetail) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityValueUpdated({ quantity, value }));
  }

  clearState() {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.clearState());
  }

  setActiveQuantity(name: string, annotationType: QuantityAnnotationType) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.setActiveQuantity({ quantity: { name, annotationType } }));
  }

  resetQuantityValueByAnnotationId(annotationId: string) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.resetQuantityValueByAnnotationId({ annotationId }));
  }

  quantityValueCleared(quantityName: string) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.quantityValueCleared({ quantityName }));
  }

  commitAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.commitAnnotationGroup({ annotationGroup }));
  }

  clearCommittedAnnotationGroup(annotationGroupId: string) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.clearCommittedAnnotationGroup({ annotationGroupId }));
  }

  removeCommittedAnnotationGroup(annotationGroupId: string) {
    this.store.dispatch(quantityTakeoffItemQuantitiesAction.removeCommittedAnnotationGroup({ annotationGroupId }));
  }
}
