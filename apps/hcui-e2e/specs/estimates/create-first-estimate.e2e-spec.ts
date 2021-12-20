import { Guid } from 'guid-typescript';
import { browser } from 'protractor/built';
import { Estimate } from '../../common/data-setup/estimates/estimate';
import { ResultType } from '../../common/enums/result-type';
import { DateHandler } from '../../common/handlers/date-handler';
import { EventHandler } from '../../common/handlers/event-handler';
import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import { ProjectsHelper } from '../../common/helpers/estimates/projects.helper';
import { ItemManagerHelper } from '../../common/helpers/item-manager/item-manager.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as EstimatesResources from '../../common/resources/estimates/estimates.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { LeftHandMenuPage } from '../../page-models/common/left-hand-menu.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';

describe('Create First Estimate', () => {
  const _customerHelper = new CustomerHelper();
  const _createEstimatePage = new CreateEstimatePage();
  const _dateHandler = new DateHandler();
  let _estimate;
  const _estimatesPage = new EstimatesPage();
  const _estimatesHelper = new EstimatesHelper();
  const _navigationHelper = new NavigationHelper();
  const _projectsHelper = new ProjectsHelper();
  const _itemManagerHelper = new ItemManagerHelper();

  beforeAll(async () => {
    if (!(await _customerHelper.AreYouOnTheCustomersPage())) {
      await _navigationHelper.Estimates();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
    }
    await _itemManagerHelper.Cleanup();
    _estimate = await _estimatesHelper.InitializeEstimate();
  });

  afterEach(async () => {
    await new LeftHandMenuPage().ClickProjectsLink();
  });

  afterAll(async () => {
    await _itemManagerHelper.Cleanup();
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Estimate Name', () => {    
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = '';
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.IsRequired, EstimatesResources.EstimateName, null, 'empty string test');
      await _createEstimatePage.ClickCancelButton();
    });

    it('Special characters', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.SpecialCharacters;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Leading spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.LeadingTrailingSpaces + estimate.EstimateName;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Trailing spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = estimate.EstimateName + CommonResources.LeadingTrailingSpaces;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Single alpha', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.AlphaSingle;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Single numeric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.NumericSingle;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Alphanumeric short', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = CommonResources.AlphaNumericShort;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Alphanumeric long', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = Guid.create().toString();
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    // No longer have max length error

    // it('Exceeds max length', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.EstimateName = CommonResources.OneHundredAndOneCharacters;
    //   await _estimatesHelper.CreateEstimateTest(
    //     true,
    //     estimate,
    //     ResultType.ExceedsMaxLength,
    //     EstimatesResources.EstimateName,
    //     '100'
    //   );
    // });
  });

  describe('Estimate Id', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = '';
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Special characters', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.SpecialCharacters;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Leading spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.SpecialCharacters;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Trailing spaces', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = estimate.EstimateId + CommonResources.LeadingTrailingSpaces;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Single alpha', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.AlphaSingle;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Single numeric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.NumericSingle;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Alphanumeric short', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = CommonResources.AlphaNumericShort;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Alphanumeric long', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateId = Guid.create().toString();
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });
  });

  describe('Bid Date & Time', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve('');
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    // Commented this test because now other characters than number cannot be added in the date field

    // it('Special characters', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = Promise.resolve(CommonResources.SpecialCharacters);
    //   await _estimatesHelper.CreateEstimateTest(
    //     true,
    //     estimate,
    //     ResultType.InvalidDateFormat,
    //     null,
    //     CommonResources.DateFormatUSEn
    //   );
    // });

    // it('Leading spaces', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = Promise.resolve(
    //     (await Promise.resolve(CommonResources.LeadingTrailingSpaces)) + (await Promise.resolve(estimate.BidDate))
    //   );
    //   await _estimatesHelper.CreateEstimateTest(
    //     true,
    //     estimate,
    //     ResultType.InvalidDateFormat,
    //     null,
    //     CommonResources.DateFormatUSEn
    //   );
    // });

    // it('Trailing spaces', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = Promise.resolve(
    //     (await Promise.resolve(estimate.BidDate)) + (await Promise.resolve(CommonResources.LeadingTrailingSpaces))
    //   );
    //   await _estimatesHelper.CreateEstimateTest(
    //     true,
    //     estimate,
    //     ResultType.InvalidDateFormat,
    //     null,
    //     CommonResources.DateFormatUSEn
    //   );
    // });

    // it('Single alpha', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = Promise.resolve(CommonResources.AlphaSingle);
    //   await _estimatesHelper.CreateEstimateTest(
    //     true,
    //     estimate,
    //     ResultType.InvalidDateFormat,
    //     null,
    //     CommonResources.DateFormatUSEn
    //   );
    // });

    // it('Single numeric', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = Promise.resolve(CommonResources.NumericSingle);
    //   await _estimatesHelper.CreateEstimateTest(
    //     true,
    //     estimate,
    //     ResultType.InvalidDateFormat,
    //     null,
    //     CommonResources.DateFormatUSEn
    //   );
    // });

    // it('Alphanumeric short', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = Promise.resolve(CommonResources.AlphaNumericShort);
    //   await _estimatesHelper.CreateEstimateTest(
    //     true,
    //     estimate,
    //     ResultType.InvalidDateFormat,
    //     null,
    //     CommonResources.DateFormatUSEn
    //   );
    // });

    // it('Alphanumeric long', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = Promise.resolve(Guid.create().toString());
    //   await _estimatesHelper.CreateEstimateTest(
    //     true,
    //     estimate,
    //     ResultType.InvalidDateFormat,
    //     null,
    //     CommonResources.DateFormatUSEn
    //   );
    // });

    // Commented this tests because for now, you cannot delete the date from keayboard. This will be fixed later

    // it('Yesterday', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = _dateHandler.GetDate(-1);
    //   await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.BidDateMinRange);
    // });

    it('Tomorrow', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(1);
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('+1 year - 1 day', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(364);
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('+1 year', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(365);
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('+1 year + 1 day', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = _dateHandler.GetDate(366);
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });
  });

  describe('Labor Units', () => {
    it('Trimble Labor', async () => {
      const estimate = new Estimate(_estimate);
      estimate.LaborUnits = CommonResources.TrimbleLabor;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });
  });

  describe('Measurement Units', () => {
    it('US customary units', async () => {
      const estimate = new Estimate(_estimate);
      estimate.MeasurementUnits = CommonResources.USCustomaryUnits;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });

    it('Metric', async () => {
      const estimate = new Estimate(_estimate);
      estimate.MeasurementUnits = CommonResources.Metric;
      await _estimatesHelper.CreateEstimateTest(true, estimate, ResultType.ValidParameters);
    });
  });

  describe('Cancel button', () => {
    afterEach(async () => {
      await _itemManagerHelper.Cleanup();
    });

    it('US customary units persisted on Cancel', async () => {
      await _projectsHelper.CreateProject('Test Project');
      await browser.sleep(8000);
      await _estimatesPage.ClickCreateYourFirstEstimateButton();
      await _createEstimatePage.ClickCancelButton();
      await _estimatesPage.ClickCreateYourFirstEstimateButton();
      expect(await _createEstimatePage.GetMeasurementUnitsValue()).toBe(CommonResources.USCustomaryUnits);
    });

    it('Cancel', async () => {
      await _projectsHelper.CreateProject('Test Project');
      await browser.sleep(8000);
      await _estimatesPage.ClickCreateYourFirstEstimateButton();
      await _createEstimatePage.ClickCancelButton();
      expect(await new EventHandler().IsElementInvisible(_createEstimatePage.CreateEstimatePopup)).toBe(true);
    });
  });
});
