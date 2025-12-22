import { PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, props } from '@ngrx/store';

export const clearState = createAction('[Quantity Takeoff Item Quantities] Clear State ');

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

