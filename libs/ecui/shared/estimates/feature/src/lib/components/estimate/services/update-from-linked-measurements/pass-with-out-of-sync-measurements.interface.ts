import { Pass, PassValue } from '../../../../data/pass';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { PassValueWithOutOfSyncMeasurement } from './pass-value-with-out-of-sync-measurement.interface';

export interface PassWithOutOfSyncMeasurements
{
  originalPass: Pass,
  outOfSyncPassValues: Map<string, PassValueWithOutOfSyncMeasurement>, // the key is the pass value name
  formula: Formula | null, // null if the formula was not yet retrieved or a failure occured
  updatedPassResult: PassValue | null, // null if the values was not yet calculated or a failure occured
  updatedPassValues: PassValue[], // this contains all the pass values used for the calculation, including the ones that are not out of sync
  failureReason: string, // if formula evaluation or other reason
}
