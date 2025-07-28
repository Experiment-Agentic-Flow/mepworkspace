import { ContentItem } from "@hcworkspace/data-models/estimate-models";
import { createAction, props } from "@ngrx/store";
import { AnnotationGroup } from "@hcworkspace/shared/estimating/annotations/model";

export const contentSelected = createAction(
  '[HVAC Takeoff] Content Selected', 
  props<{ catalog: string, itemId: string }>()
);

export const takeoffCommitted = createAction(
  '[HVAC Takeoff] Committed',
  props<{ annotationGroups?: AnnotationGroup[] | null }>()
);

export const contentDetailsLoaded = createAction(
  '[HVAC Takeoff] Content Details Loaded', props<{ content: ContentItem }>());
