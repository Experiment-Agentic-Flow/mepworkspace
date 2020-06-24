import { Guid } from 'guid-typescript';
import * as CommonResources from '../../../common/resources/common.resources.json';
import { DateHandler } from '../../handlers/date-handler';

export class Estimate {
  constructor(estimate?: Estimate) {
    if (estimate != null) {
      this.BidDate = estimate.BidDate;
      this.EstimateId = estimate.EstimateId;
      this.EstimateName = estimate.EstimateName;
      this.LaborUnits = estimate.LaborUnits;
      this.MeasurementUnits = estimate.MeasurementUnits;
    }
  }

  BidDate = new DateHandler().GetDate(1);
  EstimateId = Guid.create().toString();
  EstimateName = Guid.create().toString();
  LaborUnits = CommonResources.TrimbleLabor;
  MeasurementUnits = CommonResources.USCustomaryUnits;
}
