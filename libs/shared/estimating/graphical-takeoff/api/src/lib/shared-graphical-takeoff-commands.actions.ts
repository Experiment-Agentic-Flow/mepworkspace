import { createActionGroup, props } from '@ngrx/store';

export const SharedGraphicalTakeoffCommands = createActionGroup({
  source: 'SharedGraphicalTakeoff API',
  events: {
    'Restore Annotation Group In Canvas': props<{ groupId: string }>(),
    'Select Annotations By Measurement Ids On Drawing': props<{
      measurementIds: string[];
      drawingId: string;
      isExternal?: boolean;
    }>(),
  },
});
