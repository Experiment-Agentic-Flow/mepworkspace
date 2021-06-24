import { Guid } from 'guid-typescript';
import { browser } from 'protractor';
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
import { EstimatesPage } from '../../page-models/estimates/estimates.page';
import { ItemManagerHelper } from '../../common/helpers/item-manager/item-manager.helper';

describe('Create Subsequent Estimate', () => {
  const _createEstimatePage = new CreateEstimatePage();
  const _dateHandler = new DateHandler();
  let _estimate;
  const _firstEstimate = new Estimate();
  const _estimatesHelper = new EstimatesHelper();
  const _estimatesPage = new EstimatesPage();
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
    await _estimatesHelper.CreateFirstEstimate(_firstEstimate);
  });

  beforeEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Estimates);
  });

  afterAll(async () => {
    await _estimatesHelper.DeleteEstimate(_firstEstimate.EstimateName);
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  describe('Estimate Name', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = '';
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.IsRequired,
        EstimatesResources.EstimateName
      );
    });

    it('Special characters', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.SpecialCharacters;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Leading spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.LeadingTrailingSpaces + estimate.EstimateName;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Trailing spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = estimate.EstimateName + CommonResources.LeadingTrailingSpaces;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Single alpha', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.AlphaSingle;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Single numeric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.NumericSingle;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Alphanumeric short', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.AlphaNumericShort;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Alphanumeric long', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = Guid.create().toString();
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Exceeds max length', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.OneHundredAndOneCharacters;
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.ExceedsMaxLength,
        EstimatesResources.EstimateName,
        '100'
      );
    });

    it('Duplicate', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = _firstEstimate.EstimateName;
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.DuplicateValue,
        EstimatesResources.EstimateName
      );
    });
  });

  describe('Estimate Id', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = '';
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Special characters', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.SpecialCharacters;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Leading spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.LeadingTrailingSpaces + estimate.EstimateId;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Trailing spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = estimate.EstimateId + CommonResources.LeadingTrailingSpaces;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Single alpha', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.AlphaSingle;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Single numeric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.NumericSingle;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Alphanumeric short', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.AlphaNumericShort;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Alphanumeric long', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = Guid.create().toString();
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Duplicate', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = _firstEstimate.EstimateId;
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.DuplicateValue,
        EstimatesResources.EstimateId
      );
    });
  });

  describe('Bid Date & Time', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve('');
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Special characters', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.SpecialCharacters);
      await _estimatesHelper.CreateEstimateTest(
        false,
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
      await _estimatesHelper.CreateEstimateTest(
        false,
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
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Single alpha', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.AlphaSingle);
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Single numeric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.NumericSingle);
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Alphanumeric short', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(CommonResources.AlphaNumericShort);
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Alphanumeric long', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve(Guid.create().toString());
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.InvalidDateFormat,
        null,
        CommonResources.DateFormatUSEn
      );
    });

    it('Yesterday', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(-1);
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.BidDateMinRange);
    });

    // completion of this test is pending clarification of expected result
    xit('Today', async () => {});

    it('Tomorrow', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(1);
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('+1 year - 1 day', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(364);
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('+1 year', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(365);
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('+1 year + 1 day', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(366);
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.BidDateMaxRange);
    });
  });

  describe('Labor Units', () => {
    it('Trimble Labor', async () => {
      const estimate = new Estimate(_estimate);
      estimate.LaborUnits = CommonResources.TrimbleLabor;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });
  });

  describe('Measurement Units', () => {
    it('US customary units', async () => {
      const estimate = new Estimate(_estimate);
      estimate.MeasurementUnits = CommonResources.USCustomaryUnits;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    it('Metric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.MeasurementUnits = CommonResources.Metric;
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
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
