import { browser } from 'protractor';
import * as ErrorsResources from '../../../common/resources/errors/errors.resources.json';
import { CreateEstimatePage } from '../../../page-models/estimates/create-estimate.page';
import { Estimate } from '../../data-setup/estimates/estimate';
import { ErrorHandler } from '../../handlers/error-handler';
import { StateHandler } from '../../handlers/state-handler';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';

export class EstimateValidation {
  constructor() {
    this.CreateEstimatePage = new CreateEstimatePage();
    this.ErrorHandler = new ErrorHandler();
    this.EstimatesPage = new EstimatesPage();
  }

  CreateEstimatePage: CreateEstimatePage;
  ErrorHandler: ErrorHandler;
  EstimatesPage: EstimatesPage;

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
    // removed the expect statements that get the data from state since there are old estimates not being removed
    // due to HON-12690: [Projects] When a project is deleted sometimes the associated estimate is left behind

    // Estimate Name
    expect(await this.EstimatesPage.GetEstimateNameInRowText()).toEqual(await expectedEstimate.EstimateName.trim());

    // Estimate ID
    expect(await this.EstimatesPage.GetEstimateIdInRowText()).toEqual(await expectedEstimate.EstimateId.trim());
    
    // Submit By Date
    expect(await this.EstimatesPage.GetSubmitByDateInRowText()).toEqual(expectedEstimate.BidDate);

    // Industry
    expect(await this.EstimatesPage.GetIndustryInRowText()).toEqual(expectedEstimate.Industry);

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
