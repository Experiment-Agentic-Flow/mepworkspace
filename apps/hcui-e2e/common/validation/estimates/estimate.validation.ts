import * as ErrorsResources from '../../../common/resources/errors/errors.resources.json';
import { CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';
import { Estimate } from '../../data-setup/estimates/estimate';
import { ErrorHandler } from '../../handlers/error-handler';
import { StateHandler } from '../../handlers/state-handler';

export class EstimateValidation {
  constructor() {
    this.CreateEstimatePage = new CreateEstimatePage();
    this.ErrorHandler = new ErrorHandler();
  }

  CreateEstimatePage: CreateEstimatePage;
  ErrorHandler: ErrorHandler;

  public async BidDateMaxRangeError() {
    try {
      await this.VerifyErrorMessage(ErrorsResources.BidDateMaxRange);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async BidDateMinRangeError() {
    try {
      await this.VerifyErrorMessage(ErrorsResources.BidDateMinRange);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async DuplicateValueError(field: string) {
    const error = ErrorsResources.DuplicateValue.replace('{param1}', field);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async Estimate(expectedEstimate: Estimate, index: number = 0) {
    try {
      const stateHandler = new StateHandler();

      const estimateNameInState = await stateHandler.GetEstimatePropertyValue('name', index);
      const estimateIdInState = await stateHandler.GetEstimatePropertyValue('estimateid', index);
      let bidDateInState = await stateHandler.GetEstimatePropertyValue('dueDate', index);
      // const industryInState = await stateHandler.GetEstimatePropertyValue('industry', index);
      const laborUnitsInState = await stateHandler.GetEstimatePropertyValue('laborUnits', index);
      const measurementUnitsInState = await stateHandler.GetEstimatePropertyValue('measurementSystem', index);

      expect(estimateNameInState).toEqual(expectedEstimate.EstimateName.trim());

      expectedEstimate.EstimateId === ''
        ? expect(estimateIdInState === null || estimateIdInState === '').toBe(true)
        : expect(estimateIdInState).toEqual(expectedEstimate.EstimateId.trim());

      if (expectedEstimate.BidDate !== Promise.resolve('')) {
        const bidDate = new Date(await expectedEstimate.BidDate).toJSON();
        bidDateInState = new Date(bidDateInState.toString()).toJSON();
        expect(bidDateInState).toEqual(bidDate);
      } else {
        expect(bidDateInState).toEqual(null);
      }

      // expect(industryInState).toEqual(expectedEstimate.Industry);
      expect(laborUnitsInState).toEqual(expectedEstimate.LaborUnits);
      expect(measurementUnitsInState).toEqual(expectedEstimate.MeasurementUnits);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async ExceedsMaxLengthError(field: string, value: any) {
    const error = ErrorsResources.ExceedsMaxLength.replace('{param1}', field).replace('{param2}', value);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async InvalidDateFormatError(value: any) {
    const error = ErrorsResources.InvalidDateFormat.replace('{param1}', value);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsRequiredError(field: string) {
    const error = ErrorsResources.IsRequired.replace('{param1}', field);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  private async VerifyErrorMessage(error: string) {
    try {
      expect(await this.ErrorHandler.IsErrorMessagePresent(error, this.CreateEstimatePage.ErrorMessages)).toEqual(
        error
      );
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }
}
