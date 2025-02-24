import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const MEASUREMENTS_ACTIONS_SOURCE = 'Measurements Page';

export const MeasurementsActions = createActionGroup({
  source: MEASUREMENTS_ACTIONS_SOURCE,
  events: {
    'Set Is Summary Open': props<{ isOpen: boolean }>(),
    'Download Summary': emptyProps(),
    'Download Summary Success': emptyProps(),
    'Download Summary Error': emptyProps(),
  },
});
