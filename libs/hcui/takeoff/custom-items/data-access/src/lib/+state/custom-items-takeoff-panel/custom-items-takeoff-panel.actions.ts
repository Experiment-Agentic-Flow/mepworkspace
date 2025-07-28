import { createAction, props } from '@ngrx/store';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

// The actions declared within this file are to be dispatched exclusively by the CustomItemsTakeoffPanelComponent via the CustomItemsTakeoffPanelFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Custom Items Takeoff Panel]

export const takeoffCommitted = createAction(
  '[Custom Items Takeoff Panel] Committed',
  props<{ annotationGroups?: AnnotationGroup[] | null }>()
);
