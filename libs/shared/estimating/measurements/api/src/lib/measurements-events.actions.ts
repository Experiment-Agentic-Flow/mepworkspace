import { MeasurementPatch } from '@hcworkspace/shared/estimating/annotations/model';
import { createActionGroup, props } from '@ngrx/store';

export const MeasurementsEvents = createActionGroup({
  source: 'Measurements API',
  events: {
    'Measurement Patched': props<{
      measurementId: string;
      patch: MeasurementPatch;
    }>(),
  },
});
