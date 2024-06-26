import { createAction, props, union } from '@ngrx/store';

export const restoreAnnotationGroupInCanvas = createAction(
  '[SharedGraphicalTakeoff Page] Restore Annotation Group In Canvas',
  props<{ groupId: string }>()
);

const allSharedGraphicalTakeoffCommands = union({
  restoreAnnotationGroupInCanvas,
});
export type SharedGraphicalTakeoffCommandsUnion = typeof allSharedGraphicalTakeoffCommands;
