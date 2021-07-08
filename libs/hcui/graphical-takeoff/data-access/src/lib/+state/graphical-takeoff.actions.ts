import { AnnotationGroup } from '@hcworkspace/shared/annotations/data-access';
import { createAction, props } from '@ngrx/store';

export const saveAnnotations = createAction('[GraphicalTakeoff] Save Annotations');

export const saveAnnotationsSuccess = createAction(
  '[GraphicalTakeoff] Save Annotations Success',
  props<{ data: any }>()
);

export const saveAnnotationsFailure = createAction(
  '[GraphicalTakeoff] Save Annotations Failure',
  props<{ error: any }>()
);

export const updateScale = createAction(
  '[GraphicalTakeoff] Update Estimate Line Items Scale',
  props<{ drawingId: string; scaleMultiplierRatio: number }>());

export const updateScaleSuccess = createAction(
  '[GraphicalTakeoff] Update Estimate Line Items Scale Success',
  props<{ drawingId: string }>()
);

export const updateScaleFailure = createAction(
  '[GraphicalTakeoff] Update Estimate Line Items Scale Failure',
  props<{ message: any }>()
);

export const auditTrailRefreshed = createAction(
  '[GraphicalTakeoff] Audit Trail Refreshed'
);

export const updateAnnotationGroup = createAction(
  '[GraphicalTakeoff] Update Annotation Group',
  props<{ annotationGroup: AnnotationGroup; quantity: number }>());

export const updateAnnotationGroupSuccess = createAction(
  '[GraphicalTakeoff] Update Annotation Group Success'
);

export const updateAnnotationGroupFailure = createAction(
  '[GraphicalTakeoff] Update Annotation Group Failure',
  props<{ message: any }>()
);

export const deleteTakeoff = createAction(
  '[GraphicalTakeoff] Delete Takeoff',
  props<{ estimateLineItemId: string; itemDescription: string }>()
);

export const deleteTakeoffSuccess = createAction(
  '[GraphicalTakeoff] Delete Takeoff Success',
  props<{ estimateLineItemId: string }>()
);

export const deleteTakeoffFailure = createAction(
  '[GraphicalTakeoff] Delete Takeoff Failure',
  props<{ message: any }>()
);

export const deleteTakeoffCommandSent = createAction(
  '[GraphicalTakeoff] Delete Takeoff Canvas Command Sent'
);