import { Signal } from '@angular/core';

export abstract class MeasurementsApi {
  abstract isInAppMeasurementSummaryEnabled: Signal<boolean>;

  abstract toggleIsInAppMeasurementSummaryEnabled(isEnabled: boolean): void;
}
