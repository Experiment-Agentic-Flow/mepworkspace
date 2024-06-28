import { createAction, props } from '@ngrx/store';

export const restoreAnnotationGroupInCanvas = createAction(
  '[SharedGraphicalTakeoff API] Restore Annotation Group In Canvas',
  props<{ groupId: string }>()
);

export const SharedGraphicalTakeoffCommands = {
  restoreAnnotationGroupInCanvas,
};
