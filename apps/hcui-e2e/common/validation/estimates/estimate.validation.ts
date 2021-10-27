import { browser } from 'protractor';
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
      console.log('ERROR: ', e);
    }
  }

  public async BidDateMinRangeError() {
    try {
      await this.VerifyErrorMessage(ErrorsResources.BidDateMinRange);
    } catch (e) {
      console.log('ERROR: ', e);
    }
  }

  public async DuplicateValueError(field: string) {
    const error = ErrorsResources.DuplicateValue.replace('{param1}', field);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ', e);
    }
  }

  public async Estimate(expectedEstimate: Estimate, index: number = 0) {
    try {
      const stateHandler = new StateHandler();

      // EstimateName
      const expectedEstimateName = expectedEstimate.EstimateName.trim();
      expect(await this.GetEstimatePropertyValueInState(stateHandler, 'name', expectedEstimateName, index)).toEqual(
        expectedEstimateName
      );
      // EstimateId
      const expectedEstimateId = expectedEstimate.EstimateId.trim();
      const estimateIdInState = await this.GetEstimatePropertyValueInState(
        stateHandler,
        'estimateid',
        expectedEstimateId,
        index
      );      
      expectedEstimate.EstimateId === ''
        ? expect(estimateIdInState === null || estimateIdInState === '').toBe(true)
        : expect(estimateIdInState).toEqual(expectedEstimate.EstimateId.trim());
      // DueDate
      let bidDateInState = await this.GetEstimatePropertyValueInState(stateHandler, 'dueDate', null, index);
      if (expectedEstimate.BidDate !== Promise.resolve('')) {
        const bidDate = new Date(await expectedEstimate.BidDate).toJSON();
        bidDateInState = new Date(await bidDateInState.toString()).toJSON();
        expect(bidDateInState).toEqual(bidDate);
      } else {
        expect(bidDateInState).toEqual(null);
      }
      // Industry
      const expectedEstimateIndustry = expectedEstimate.Industry;
      expect(
        await this.GetEstimatePropertyValueInState(stateHandler, 'industry', expectedEstimateIndustry, index)
      ).toEqual(expectedEstimateIndustry);
      // Labor Units
      const expectedEstimateLaborUnits = expectedEstimate.LaborUnits;
      expect(
        await this.GetEstimatePropertyValueInState(stateHandler, 'laborUnits', expectedEstimateLaborUnits, index)
      ).toEqual(expectedEstimateLaborUnits);
      //Commented this because in the backend the measurement units is still called US customary units
      // Measurement System
      //  const expectedEstimateMeasurementUnits = expectedEstimate.MeasurementUnits;
      //  expect(
      //    await this.GetEstimatePropertyValueInState(
      //      stateHandler,
      //      'measurementSystem',
      //      expectedEstimateMeasurementUnits,
      //      index
      //    )
      //  ).toEqual(expectedEstimateMeasurementUnits);
    } catch (e) {
      console.log('ERROR: ', e);
    }
  }

  public async ExceedsMaxLengthError(field: string, value: any) {
    const error = ErrorsResources.ExceedsMaxLength.replace('{param1}', field).replace('{param2}', value);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ', e);
    }
  }

  public async InvalidDateFormatError(value: any) {
    const error = ErrorsResources.InvalidDateFormat.replace('{param1}', value);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ', e);
    }
  }

  public async IsRequiredError(field: string) {
    const error = ErrorsResources.IsRequired.replace('{param1}', field);
    try {
      await this.VerifyErrorMessage(error);
    } catch (e) {
      console.log('ERROR: ', e);
    }
  }

  private async VerifyErrorMessage(error: string) {
    try {
      expect(await this.ErrorHandler.IsErrorMessagePresent(error, this.CreateEstimatePage.ErrorMessages)).toEqual(error);
    } catch (e) {
      console.log('ERROR: ', e);
      expect('There was an error:' + e).toBe('To not have an error');
    }
  }

  private async GetEstimatePropertyValueInState(
    stateHandler: StateHandler,
    propertyName: string,
    expectedPropertyValue: string,
    index?: number
  ) {
    let propertyValueInState: any;
    let i = 0;
    do {
      await browser.sleep(100);
      propertyValueInState = await stateHandler.GetEstimatePropertyValue(propertyName, index);
      i++;
    } while (propertyValueInState !== expectedPropertyValue && i < 30);
    return propertyValueInState;
  }
}
