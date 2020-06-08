import { EstimatesHelper } from '../../../common/helpers/estimates/estimates.helper';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { Estimate } from '../../data-setup/estimates/estimate';
import { ResultType } from '../../enums/result-type';
import { EstimateValidation } from '../../validation/estimates/estimate.validation';

export class FirstEstimatesHelper {
  constructor() {
    this.EstimatesHelper = new EstimatesHelper();
    this.EstimateValidation = new EstimateValidation();
  }

  EstimatesHelper: EstimatesHelper;
  EstimateValidation: EstimateValidation;

  public async CreateFirstEstimate(estimate: Estimate): Promise<any> {
    await new EstimatesPage().ClickCreateYourFirstEstimateButton();
    await this.EstimatesHelper.CreateEstimate(estimate);
  }

  public async CreateFirstEstimateTest(estimate: Estimate, resultType: ResultType, field?, value?) {
    await this.CreateFirstEstimate(estimate);

    switch (resultType) {
      case ResultType.BidDateMaxRange:
        await this.EstimateValidation.BidDateMaxRangeError();
        break;
      case ResultType.BidDateMinRange:
        await this.EstimateValidation.BidDateMinRangeError();
        break;
      case ResultType.ExceedsMaxLength:
        await this.EstimateValidation.ExceedsMaxLengthError(field, value);
        break;
      case ResultType.InvalidDateFormat:
        await this.EstimateValidation.InvalidDateFormatError(value);
        break;
      case ResultType.IsRequired:
        await this.EstimateValidation.IsRequiredError(field);
        break;
      default:
        try {
          await this.EstimateValidation.Estimate(estimate);
        } finally {
          await this.EstimatesHelper.DeleteEstimate(estimate.EstimateName.trim());
        }
        break;
    }
  }
} // end EstimateHelper
