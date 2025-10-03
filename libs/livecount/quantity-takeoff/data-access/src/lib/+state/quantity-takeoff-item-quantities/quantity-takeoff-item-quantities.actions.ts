import { QuantityAnnotationType, PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, props } from '@ngrx/store';

export const clearState = createAction('[Quantity Takeoff Item Quantities] Clear State ');
export const setActiveQuantity = createAction(
  '[Quantity Takeoff Item Quantities] Set Active Quantity',
  props<{ quantity: { name: string; annotationType: QuantityAnnotationType } }>()
);

export const resetQuantityValueByAnnotationId = createAction(
  '[Quantity Takeoff Item Quantities] Reset Quantity Value',
  props<{ annotationId: string }>()
);
export const quantityValueUpdated = createAction(
  '[Quantity Takeoff Item Quantities] Quantity Updated',
  props<{ quantity: string; value: PropertyDetail }>()
);

export const quantityValueCleared = createAction(
  '[Quantity Takeoff Item Quantities] Quantity Cleared',
  props<{ quantityName: string }>()
);

export const commitAnnotationGroup = createAction(
  '[Quantity Takeoff Item Quantities] Commit Annotation Group',
  props<{ annotationGroup: AnnotationGroup }>()
);

export const clearCommittedAnnotationGroup = createAction(
  '[Quantity Takeoff Item Quantities] Clear Committed Annotation Group',
  props<{ annotationGroupId: string }>()
);

export const removeCommittedAnnotationGroup = createAction(
  '[Quantity Takeoff Item Quantities] Remove Committed Annotation Group',
  props<{ annotationGroupId: string }>()
);

