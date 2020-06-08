import { Guid } from 'guid-typescript';
import { Estimate } from '../../common/data-setup/estimates/estimate';
import { DateHandler } from '../../common/handlers/date-handler';
import { EventHandler } from '../../common/handlers/event-handler';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import { FirstEstimatesHelper } from '../../common/helpers/estimates/first-estimates.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as EstimatesResources from '../../common/resources/estimates/estimates.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { EstimateValidation } from '../../common/validation/estimates/estimate.validation';
import { HeaderPage } from '../../page-models/common/header.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';

describe('Edit Estimate', () => {
  let _dateHandler = new DateHandler();
  let _estimate = new Estimate();
  let _estimatesHelper = new EstimatesHelper();
  let _estimateValidation = new EstimateValidation();
  let _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.Estimates();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
    await new FirstEstimatesHelper().CreateFirstEstimate(_estimate);
  });

  beforeEach(async () => {
    await _navigationHelper.EditEstimate(_estimate.EstimateName);
  });

  afterAll(async () => {
    await _estimatesHelper.DeleteEstimate(_estimate.EstimateName);
  });

  describe('Estimate Name', () => {
    it('Empty string', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = '';
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.IsRequiredError(EstimatesResources.EstimateName);
    });

    it('Special characters', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.SpecialCharacters;
      try {
        await _estimatesHelper.EditEstimate(estimate);
        await _estimateValidation.Estimate(estimate);
      } finally {
        await _navigationHelper.EditEstimate(estimate.EstimateName);
        await _estimatesHelper.EditEstimate(_estimate);
      }
    });

    it('Leading spaces', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.LeadingTrailingSpaces + estimate.EstimateName;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Trailing spaces', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = estimate.EstimateName + CommonResources.LeadingTrailingSpaces;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Single alpha', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.AlphaSingle;
      try {
        await _estimatesHelper.EditEstimate(estimate);
        await _estimateValidation.Estimate(estimate);
      } finally {
        await _navigationHelper.EditEstimate(estimate.EstimateName);
        await _estimatesHelper.EditEstimate(_estimate);
      }
    });

    it('Single numeric', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.NumericSingle;
      try {
        await _estimatesHelper.EditEstimate(estimate);
        await _estimateValidation.Estimate(estimate);
      } finally {
        await _navigationHelper.EditEstimate(estimate.EstimateName);
        await _estimatesHelper.EditEstimate(_estimate);
      }
    });

    it('Alphanumeric short', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.AlphaNumericShort;
      try {
        await _estimatesHelper.EditEstimate(estimate);
        await _estimateValidation.Estimate(estimate);
      } finally {
        await _navigationHelper.EditEstimate(estimate.EstimateName);
        await _estimatesHelper.EditEstimate(_estimate);
      }
    });

    it('Alphanumeric long', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = Guid.create().toString();
      try {
        await _estimatesHelper.EditEstimate(estimate);
        await _estimateValidation.Estimate(estimate);
      } finally {
        await _navigationHelper.EditEstimate(estimate.EstimateName);
        await _estimatesHelper.EditEstimate(_estimate);
      }
    });

    it('Exceeds max length', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.OneHundredAndOneCharacters;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.ExceedsMaxLengthError(EstimatesResources.EstimateName, '100');
    });

    it('Duplicate', async () => {
      let estimate = new Estimate();
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      try {
        await _navigationHelper.EditEstimate(_estimate.EstimateName);
        await _estimatesHelper.EditEstimate(estimate);
        await _estimateValidation.DuplicateValueError(EstimatesResources.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });

  describe('Estimate Id', () => {
    it('Empty string', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateId = '';
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Special characters', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.SpecialCharacters;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Leading spaces', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.LeadingTrailingSpaces + estimate.EstimateId;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Trailing spaces', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateId = estimate.EstimateId + CommonResources.LeadingTrailingSpaces;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Single alpha', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.AlphaSingle;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Single numeric', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.NumericSingle;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Alphanumeric short', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.AlphaNumericShort;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Alphanumeric long', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateId = Guid.create().toString();
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Duplicate', async () => {
      let estimate = new Estimate();
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      try {
        await _navigationHelper.EditEstimate(_estimate.EstimateName);
        await _estimatesHelper.EditEstimate(estimate);
        await _estimateValidation.DuplicateValueError(EstimatesResources.EstimateId);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });

  describe('Bid Date & Time', () => {
    it('Empty string', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve('');
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('Special characters', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.SpecialCharacters);
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Leading spaces', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(
        (await Promise.resolve(CommonResources.LeadingTrailingSpaces)) + (await Promise.resolve(estimate.BidDate))
      );
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Trailing spaces', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(
        (await Promise.resolve(estimate.BidDate)) + (await Promise.resolve(CommonResources.LeadingTrailingSpaces))
      );
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Single alpha', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.AlphaSingle);
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Single numeric', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.NumericSingle);
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Alphanumeric short', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.AlphaNumericShort);
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Alphanumeric long', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(Guid.create().toString());
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Yesterday', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(-1);
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.BidDateMinRangeError();
    });

    xit('Today', async () => {});

    it('Tomorrow', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(1);
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('+1 year - 1 day', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(364);
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('+1 year', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(365);
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('+1 year + 1 day', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(366);
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.BidDateMaxRangeError();
    });
  });

  describe('Measurement Units', () => {
    it('Metric', async () => {
      let estimate = new Estimate(_estimate);
      estimate.MeasurementUnits = CommonResources.Metric;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });

    it('US customary units', async () => {
      let estimate = new Estimate(_estimate);
      estimate.MeasurementUnits = CommonResources.USCustomaryUnits;
      await _estimatesHelper.EditEstimate(estimate);
      await _estimateValidation.Estimate(estimate);
    });
  });

  describe('Cancel button', () => {
    let _createEstimatePage = new CreateEstimatePage();
    it('Cancel', async () => {
      await _createEstimatePage.ClickCancelButton();
      expect(await new EventHandler().IsElementInvisible(_createEstimatePage.CreateEstimatePopup)).toBe(true);
    });
  });
});
