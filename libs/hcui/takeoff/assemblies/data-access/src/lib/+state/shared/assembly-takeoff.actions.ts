import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props } from '@ngrx/store';

export const takeoffAssembly  = createAction(
  '[Assembly Takeoff] Takeoff Assembly',
  props<{ catalog: string; itemId: string, assemblyName?: string }>()
);

export const assemblySelectedForEdit  = createAction(
  '[Assembly Takeoff] Assembly Selected For Edit',
  props<{ assembly: EstimateLineItem }>()
);

export const takeoffRecommendedAssembly  = createAction(
  '[Assembly Takeoff] Takeoff Recommended Assembly',
  props<{ catalog: string; itemId: string, annotationGroup: AnnotationGroup }>()
);

