import { EventHandler } from '../../event-handler';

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

  BidDate = new EventHandler().GetDateTomorrow();
  EstimateId = '001';
  EstimateName = 'Test Estimate ' + new Date().toLocaleString();
  LaborUnits = 'Trimble Labor';
  MeasurementUnits = 'US customary units (feet, inches)';
}