import { CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';
import { ErrorHandler } from '../../handlers/error-handler';
import { Estimate } from '../../data-setup/estimates/estimate';
import { StateHandler } from '../../handlers/state-handler';

export class EstimateValidation {
  CreateEstimatePage: CreateEstimatePage;
  StateHandler: StateHandler;

  constructor() {
    this.CreateEstimatePage = new CreateEstimatePage();
    this.StateHandler = new StateHandler();
  }

  public async ErrorMessage(error: string, field?: string) {
    try {
      let expectedError: string;
      field !== null ? (expectedError = error.replace('{param1}', field)) : (expectedError = error);
      expect(await new ErrorHandler().IsErrorMessagePresent(expectedError, this.CreateEstimatePage.ErrorMessages)).toBe(
        true
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  public async Estimate(expectedEstimate: Estimate) {
    try {
      expect(await this.StateHandler.GetEstimatePropertyValue('name')).toEqual(expectedEstimate.EstimateName.trim());
      expect(await this.StateHandler.GetEstimatePropertyValue('estimateid')).toEqual(expectedEstimate.EstimateId.trim());
      expect(await this.StateHandler.GetEstimatePropertyValue('dueDate')).toEqual(expectedEstimate.BidDate);
      expect(await this.StateHandler.GetEstimatePropertyValue('laborUnits')).toEqual(expectedEstimate.LaborUnits);
      expect(await this.StateHandler.GetEstimatePropertyValue('measurementSystem')).toEqual(expectedEstimate.MeasurementUnits);
      return true;
    } catch (error) {
      return false;
    }
  }
}
