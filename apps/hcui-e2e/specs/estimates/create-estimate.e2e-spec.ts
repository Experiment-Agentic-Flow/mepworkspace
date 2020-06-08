import { Estimate } from '../../common/data-setup/estimates/estimate';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import { FirstEstimatesHelper } from '../../common/helpers/estimates/first-estimates.helper';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { DateHandler } from '../../common/handlers/date-handler';
import { EstimateValidation } from '../../common/validation/estimates/estimate.validation';
import * as EstimatesResources from '../../common/resources/estimates/estimates.resources.json';
import * as CommonResources from '../../common/resources/common.resources.json';
import { Guid } from 'guid-typescript';
import { EventHandler } from '../../common/handlers/event-handler';
import { browser } from 'protractor';

describe('Create Subsequent Estimate', () => {

  let _createEstimatePage = new CreateEstimatePage();
  let _dateHandler = new DateHandler();
  let _estimate = new Estimate();
  let _firstEstimate = new Estimate();
  let _estimatesHelper = new EstimatesHelper();
  let _estimatesPage = new EstimatesPage();
  let _estimateValidation = new EstimateValidation();
  let _headerPage = new HeaderPage();
  let _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.Estimates();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
    await new FirstEstimatesHelper().CreateFirstEstimate(_firstEstimate);
  });
  beforeEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Estimates);    
  });
  afterAll(async () => {
    await _estimatesHelper.DeleteEstimate(_firstEstimate.EstimateName);
  });

  describe('Estimate Name', () => {
    it('Empty string', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = '';      
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.IsRequiredError(EstimatesResources.EstimateName);
    });

    it('Special characters', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.SpecialCharacters;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Leading spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.LeadingTrailingSpaces + estimate.EstimateName;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName.trim());
      }
    });

    it('Trailing spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = estimate.EstimateName + CommonResources.LeadingTrailingSpaces;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName.trim());
      }
    });

    it('Single alpha', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.AlphaSingle;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Single numeric', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.NumericSingle;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric short', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.AlphaNumericShort;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric long', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = Guid.create().toString();
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Exceeds max length', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.OneHundredAndOneCharacters;
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.ExceedsMaxLengthError(EstimatesResources.EstimateName, '100');
    });

    it('Duplicate', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = _firstEstimate.EstimateName;
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.DuplicateValueError(EstimatesResources.EstimateName);
    });
  });

  describe('Estimate Id', () => {
    it('Empty string', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = '';        
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Special characters', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.SpecialCharacters;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Leading spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.LeadingTrailingSpaces + estimate.EstimateId;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Trailing spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = estimate.EstimateId + CommonResources.LeadingTrailingSpaces;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Single alpha', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.AlphaSingle;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Single numeric', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.NumericSingle;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric short', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.AlphaNumericShort;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric long', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = Guid.create().toString();
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Duplicate', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateId = _firstEstimate.EstimateId;
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.DuplicateValueError(EstimatesResources.EstimateId);
    });
  });

  describe('Bid Date & Time', () => {
    it('Empty string', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve('');
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Special characters', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.SpecialCharacters);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Leading spaces', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(
        (await Promise.resolve(CommonResources.LeadingTrailingSpaces)) + (await Promise.resolve(estimate.BidDate))
      );
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Trailing spaces', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(
        (await Promise.resolve(estimate.BidDate)) + (await Promise.resolve(CommonResources.LeadingTrailingSpaces))
      );
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Single alpha', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.AlphaSingle);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Single numeric', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.NumericSingle);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Alphanumeric short', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.AlphaNumericShort);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Alphanumeric long', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(Guid.create().toString());
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.InvalidDateFormatError(CommonResources.DateFormatUSEn);
    });

    it('Yesterday', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(-1);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.BidDateMinRangeError();
    });

    xit('Today', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate();
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Tomorrow', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate(1);
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('+1 year - 1 day', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate(364);
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('+1 year', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate(365);
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('+1 year + 1 day', async () => {
      let estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(366);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      await _estimateValidation.BidDateMaxRangeError();
    });
  });

  describe('Labor Units', () => {
    it('Trimble Labor', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.LaborUnits = CommonResources.TrimbleLabor;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });

  describe('Measurement Units', () => {
    it('US customary units', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.MeasurementUnits = CommonResources.USCustomaryUnits;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Metric', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.MeasurementUnits = CommonResources.Metric;
        await _estimatesHelper.CreateSubsequentEstimate(estimate);
        await _estimateValidation.Estimate(estimate, 1);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('US customary units persisted on Cancel', async () => {
      await _estimatesPage.ClickCreateEstimateButton();
      await _createEstimatePage.ClickCancelButton();
      await browser.sleep(500);
      await _estimatesPage.ClickCreateEstimateButton();
      expect(await _createEstimatePage.GetMeasurementUnitsValue()).toBe(CommonResources.USCustomaryUnits);
    });
  });

  describe('Cancel button', () => {
    it('Cancel', async () => {
      await _estimatesPage.ClickCreateEstimateButton();
      await _createEstimatePage.ClickCancelButton();
      expect(await new EventHandler().IsElementInvisible(_createEstimatePage.CreateEstimatePopup)).toBe(true);
    });
  });
});
