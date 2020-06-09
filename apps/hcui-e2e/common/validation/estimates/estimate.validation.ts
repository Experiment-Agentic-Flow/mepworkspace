import * as ErrorsResources from '../../../common/resources/errors/errors.resources.json';
import { CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';
import { Estimate } from '../../data-setup/estimates/estimate';
import { ErrorHandler } from '../../handlers/error-handler';
import { StateHandler } from '../../handlers/state-handler';

export class EstimateValidation {
  constructor() {
    this.CreateEstimatePage = new CreateEstimatePage();
    this.ErrorHandler = new ErrorHandler();
    this.StateHandler = new StateHandler();
  }

  CreateEstimatePage: CreateEstimatePage;
  ErrorHandler: ErrorHandler;
  StateHandler: StateHandler;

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

  public async DuplicateValueError(field) {
    let error = ErrorsResources.DuplicateValue.replace('{param1}', field);
    try {      
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async ExceedsMaxLengthError(field, value) {
    let error = ErrorsResources.ExceedsMaxLength.replace('{param1}', field).replace('{param2}', value);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async InvalidDateFormatError(value) {
    let error = ErrorsResources.InvalidDateFormat.replace('{param1}', value);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async IsRequiredError(field) {
    let error = ErrorsResources.IsRequired.replace('{param1}', field);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  public async Estimate(expectedEstimate: Estimate, index = 0) {
    try {
      let estimateNameInState = await this.StateHandler.GetEstimatePropertyValue('name', index);
      let estimateIdInState = await this.StateHandler.GetEstimatePropertyValue('estimateid', index);
      let bidDateInState = await this.StateHandler.GetEstimatePropertyValue('dueDate', index);
      let laborUnitsInState = await this.StateHandler.GetEstimatePropertyValue('laborUnits', index);
      let measurementUnitsInState = await this.StateHandler.GetEstimatePropertyValue('measurementSystem', index);

      expect(estimateNameInState).toEqual(expectedEstimate.EstimateName.trim());
      expectedEstimate.EstimateId == ''
        ? expect(estimateIdInState).toEqual(null)
        : expect(estimateIdInState).toEqual(expectedEstimate.EstimateId.trim());

      if (expectedEstimate.BidDate !== Promise.resolve('')) {
        let bidDate = new Date(await expectedEstimate.BidDate).toJSON();
        bidDateInState = new Date(bidDateInState.toString()).toJSON();
        expect(bidDateInState).toEqual(bidDate);
      } else {
        expect(bidDateInState).toEqual(null);
      }

      expect(laborUnitsInState).toEqual(expectedEstimate.LaborUnits);
      expect(measurementUnitsInState).toEqual(expectedEstimate.MeasurementUnits);
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }

  private async VerifyErrorMessage(error) {
    try {
      expect(await this.ErrorHandler.IsErrorMessagePresent(error, this.CreateEstimatePage.ErrorMessages)).toEqual(
        error
      );
    } catch (e) {
      console.log('ERROR: ' + e);
    }
  }
}
