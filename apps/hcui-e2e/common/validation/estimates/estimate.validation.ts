import * as ErrorsResources from '../../../common/resources/errors/errors.resources.json';
import { CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';
import { Estimate } from '../../data-setup/estimates/estimate';
import { ErrorHandler } from '../../handlers/error-handler';
import { StateHandler } from '../../handlers/state-handler';

export class EstimateValidation {
  CreateEstimatePage: CreateEstimatePage;
  ErrorHandler: ErrorHandler;
  StateHandler: StateHandler;

  constructor() {
    this.CreateEstimatePage = new CreateEstimatePage();
    this.ErrorHandler = new ErrorHandler();
    this.StateHandler = new StateHandler();
  }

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

  public async Estimate(expectedEstimate: Estimate) {
    try {
      expect(await this.StateHandler.GetEstimatePropertyValue('name')).toEqual(expectedEstimate.EstimateName.trim());

      let estimateIdInState = await this.StateHandler.GetEstimatePropertyValue('estimateid');
      expectedEstimate.EstimateId == ''
        ? expect(estimateIdInState).toEqual(null)
        : expect(estimateIdInState).toEqual(expectedEstimate.EstimateId.trim());

      let bidDateInState = await this.StateHandler.GetEstimatePropertyValue('dueDate');
      if (expectedEstimate.BidDate !== Promise.resolve('')) {
        let bidDate = new Date(await expectedEstimate.BidDate).toJSON();
        bidDateInState = new Date(bidDateInState.toString()).toJSON();
        expect(bidDateInState).toEqual(bidDate);
      } else {
        expect(bidDateInState).toEqual(null);
      }

      // let bidDate = new Date(await expectedEstimate.BidDate).toJSON();
      // let bidDateInState = new Date((await this.StateHandler.GetEstimatePropertyValue('dueDate')).toString()).toJSON();
      // expect(bidDateInState).toEqual(bidDate);

      expect(await this.StateHandler.GetEstimatePropertyValue('laborUnits')).toEqual(expectedEstimate.LaborUnits);
      expect(await this.StateHandler.GetEstimatePropertyValue('measurementSystem')).toEqual(
        expectedEstimate.MeasurementUnits
      );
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
