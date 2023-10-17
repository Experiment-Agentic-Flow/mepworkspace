import { QuantityAnnotationType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { createAction, props } from '@ngrx/store';

export const quantityTakeoffItemCountUpdated = createAction('[Quantity Takeoff Item Quantities] Count Updated', props<{ value: QuantityValue }>());
export const quantityTakeoffItemWidthUpdated = createAction('[Quantity Takeoff Item Quantities] Width Updated', props<{ value: QuantityValue }>());
export const quantityTakeoffItemHeightUpdated = createAction('[Quantity Takeoff Item Quantities] Height Updated', props<{ value: QuantityValue }>());
export const quantityTakeoffItemPerimeterUpdated = createAction('[Quantity Takeoff Item Quantities] Perimeter Updated', props<{ value: QuantityValue }>());
export const quantityTakeoffItemElementSurfaceAreaUpdated = createAction('[Quantity Takeoff Item Quantities] Element Surface Area Updated', props<{ value: QuantityValue }>());
export const clearState = createAction('[Quantity Takeoff Item Quantities] Clear State ');
export const setActiveQuantity = createAction(
    '[Quantity Takeoff Item Quantities] Set Active Quantity',
    props<{ quantity: { name: string; annotationType: QuantityAnnotationType } }>()
  );
  
  export const resetQuantityValueByAnnotationId = createAction(
    '[Quantity Takeoff Item Quantities] Reset Quantity Value',
    props<{ annotationId: string }>()
  )
  export const quantityValueUpdated = createAction('[Quantity Takeoff Item Quantities] Quantity Updated', props<{ quantity: string, value: QuantityValue }>());