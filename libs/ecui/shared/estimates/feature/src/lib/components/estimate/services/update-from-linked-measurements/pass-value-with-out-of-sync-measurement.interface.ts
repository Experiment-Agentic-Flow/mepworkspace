import { PassValue } from '../../../../data/pass';

export interface PassValueWithOutOfSyncMeasurement
{
  originalPassValue: PassValue,
  updatedMeasurementValue: number, // null if a failure occured
  failureReason: string, // if conversion or other reason
}
