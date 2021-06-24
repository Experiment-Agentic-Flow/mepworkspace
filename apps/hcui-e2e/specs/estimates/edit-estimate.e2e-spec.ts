import { Guid } from 'guid-typescript';
import { Estimate } from '../../common/data-setup/estimates/estimate';
import { ResultType } from '../../common/enums/result-type';
import { DateHandler } from '../../common/handlers/date-handler';
import { EventHandler } from '../../common/handlers/event-handler';
import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as EstimatesResources from '../../common/resources/estimates/estimates.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { ItemManagerHelper } from '../../common/helpers/item-manager/item-manager.helper';
import { browser } from 'protractor';

describe('Edit Estimate', () => {
  const _dateHandler = new DateHandler();
  let _estimate;
  const _estimatesHelper = new EstimatesHelper();
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.Estimates();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
    }
    await new ItemManagerHelper().Cleanup();
    _estimate = await _estimatesHelper.InitializeEstimate();
    await _estimatesHelper.CreateFirstEstimate(_estimate);
  });

  beforeEach(async () => {
    await _navigationHelper.EditEstimate(_estimate.EstimateName);
  });

  afterAll(async () => {
    await _estimatesHelper.DeleteEstimate(_estimate.EstimateName);
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  describe('Estimate Name', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = '';
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.IsRequired, EstimatesResources.EstimateName);
    });

    it('Special characters', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.SpecialCharacters;
      try {
        await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
      } finally {
        await _estimatesHelper.ResetEstimate(estimate, _estimate);
      }
    });

    it('Leading spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.LeadingTrailingSpaces + estimate.EstimateName;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Trailing spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = estimate.EstimateName + CommonResources.LeadingTrailingSpaces;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Single alpha', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.AlphaSingle;
      try {
        await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
      } finally {
        await _estimatesHelper.ResetEstimate(estimate, _estimate);
      }
    });

    it('Single numeric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.NumericSingle;
      try {
        await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
      } finally {
        await _estimatesHelper.ResetEstimate(estimate, _estimate);
      }
    });

    it('Alphanumeric short', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.AlphaNumericShort;
      try {
        await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
      } finally {
        await _estimatesHelper.ResetEstimate(estimate, _estimate);
      }
    });

    it('Alphanumeric long', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = Guid.create().toString();
      try {
        await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
      } finally {
        await _estimatesHelper.ResetEstimate(estimate, _estimate);
      }
    });

    it('Exceeds max length', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.OneHundredAndOneCharacters;
      await _estimatesHelper.EditEstimateTest(
        estimate,
        ResultType.ExceedsMaxLength,
        EstimatesResources.EstimateName,
        '100'
      );
    });

    it('Duplicate', async () => {
      const estimate = new Estimate();
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      try {
        await _navigationHelper.EditEstimate(_estimate.EstimateName);
        await _estimatesHelper.EditEstimateTest(estimate, ResultType.DuplicateValue, EstimatesResources.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });

  describe('Estimate Id', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = '';
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Special characters', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.SpecialCharacters;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Leading spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.LeadingTrailingSpaces + estimate.EstimateId;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Trailing spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = estimate.EstimateId + CommonResources.LeadingTrailingSpaces;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Single alpha', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.AlphaSingle;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Single numeric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.NumericSingle;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Alphanumeric short', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.AlphaNumericShort;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Alphanumeric long', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = Guid.create().toString();
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Duplicate', async () => {
      const estimate = new Estimate();
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
      await _estimatesHelper.CreateSubsequentEstimate(estimate);
      try {
        await _navigationHelper.EditEstimate(_estimate.EstimateName);
        await _estimatesHelper.EditEstimateTest(estimate, ResultType.DuplicateValue, EstimatesResources.EstimateId);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });

  describe('Bid Date & Time', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve('');
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('Special characters', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.SpecialCharacters);
      await _estimatesHelper.EditEstimateTest(
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Leading spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(
        (await Promise.resolve(CommonResources.LeadingTrailingSpaces)) + (await Promise.resolve(estimate.BidDate))
      );
      await _estimatesHelper.EditEstimateTest(
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Trailing spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(
        (await Promise.resolve(estimate.BidDate)) + (await Promise.resolve(CommonResources.LeadingTrailingSpaces))
      );
      await _estimatesHelper.EditEstimateTest(
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Single alpha', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.AlphaSingle);
      await _estimatesHelper.EditEstimateTest(
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Single numeric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.NumericSingle);
      await _estimatesHelper.EditEstimateTest(
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Alphanumeric short', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.AlphaNumericShort);
      await _estimatesHelper.EditEstimateTest(
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Alphanumeric long', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(Guid.create().toString());
      await _estimatesHelper.EditEstimateTest(
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Yesterday', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(-1);
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.BidDateMinRange);
    });

    // completion of this test is pending clarification of expected result
    xit('Today', async () => {});

    it('Tomorrow', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(1);
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('+1 year - 1 day', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(364);
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('+1 year', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(365);
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('+1 year + 1 day', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(366);
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.BidDateMaxRange);
    });
  });

  describe('Measurement Units', () => {
    it('Metric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.MeasurementUnits = CommonResources.Metric;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });

    it('US customary units', async () => {
      const estimate = new Estimate(_estimate);
      estimate.MeasurementUnits = CommonResources.USCustomaryUnits;
      await _estimatesHelper.EditEstimateTest(estimate, ResultType.ValidParameters);
    });
  });

  describe('Cancel button', () => {
    const _createEstimatePage = new CreateEstimatePage();
    it('Cancel', async () => {
      await _createEstimatePage.ClickCancelButton();
      expect(await new EventHandler().IsElementInvisible(_createEstimatePage.CreateEstimatePopup)).toBe(true);
    });
  });
});
