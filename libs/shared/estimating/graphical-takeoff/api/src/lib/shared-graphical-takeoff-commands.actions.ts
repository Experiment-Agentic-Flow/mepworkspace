import { createActionGroup, props } from '@ngrx/store';

export const SharedGraphicalTakeoffCommands = createActionGroup({
  source: 'SharedGraphicalTakeoff API',
  events: {
    'Restore Annotation Group In Canvas': props<{ groupIds: string[] }>(),
  },
});
