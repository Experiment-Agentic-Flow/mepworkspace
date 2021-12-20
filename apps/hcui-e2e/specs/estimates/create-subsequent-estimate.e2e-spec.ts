import { Guid } from 'guid-typescript';
import { browser } from 'protractor/built';
import { Estimate } from '../../common/data-setup/estimates/estimate';
import { ResultType } from '../../common/enums/result-type';
import { DateHandler } from '../../common/handlers/date-handler';
import { EventHandler } from '../../common/handlers/event-handler';
import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import { ItemManagerHelper } from '../../common/helpers/item-manager/item-manager.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as EstimatesResources from '../../common/resources/estimates/estimates.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { LeftHandMenuPage } from '../../page-models/common/left-hand-menu.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';
import { ProjectsPage } from '../../page-models/estimates/projects.page';

describe('Create Subsequent Estimate', () => {
  const _createEstimatePage = new CreateEstimatePage();
  const _customerHelper = new CustomerHelper();
  const _dateHandler = new DateHandler();
  let _estimate;
  const _firstEstimate = new Estimate();
  const _estimatesHelper = new EstimatesHelper();
  const _estimatesPage = new EstimatesPage();
  const _navigationHelper = new NavigationHelper();
  const _projectsPage = new ProjectsPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _leftHandMenuPage = new LeftHandMenuPage;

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

  beforeEach(async () => {
    await _leftHandMenuPage.ClickProjectsLink();
    await _estimatesHelper.CreateFirstEstimate(_firstEstimate);
  });

  afterAll(async () => {
    await _itemManagerHelper.Cleanup();
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Estimate Name', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.EstimateName = '';
      await _estimatesHelper.CreateEstimateTest(
        false,
        estimate,
        ResultType.IsRequired,
        EstimatesResources.EstimateName,
        null,
        'empty string test'
      );
      await _createEstimatePage.ClickCancelButton();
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

    // No longer have a max length

    // it('Exceeds max length', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.EstimateName = CommonResources.OneHundredAndOneCharacters;
    //   await _estimatesHelper.CreateEstimateTest(
    //     false,
    //     estimate,
    //     ResultType.ExceedsMaxLength,
    //     EstimatesResources.EstimateName,
    //     '100'
    //   );
    // });

    // Commented this test because there is no limitation. You can create tests with duplicate names

    // // it('Duplicate', async () => {
    // //   const estimate = new Estimate(_estimate);
    // //   estimate.EstimateName = _firstEstimate.EstimateName;
    // //   await _estimatesHelper.CreateEstimateTest(
    // //     false,
    // //     estimate,
    // //     ResultType.DuplicateValue,
    // //     EstimatesResources.EstimateName
    // //   );
    // });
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

    // Allowed to have duplicate names

    // it('Duplicate', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.EstimateId = _firstEstimate.EstimateId;
    //   await _estimatesHelper.CreateEstimateTest(
    //     false,
    //     estimate,
    //     ResultType.DuplicateValue,
    //     EstimatesResources.EstimateId
    //   );
    // });
  });

  describe('Bid Date & Time', () => {
    it('Empty string', async () => {
      const estimate = new Estimate(_estimate);
      estimate.BidDate = Promise.resolve('');
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters, null, 1);
    });

    // Commented this test because now other characters than number cannot be added in the date field 

    // it('Special characters', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = Promise.resolve(CommonResources.SpecialCharacters);
    //   await _estimatesHelper.CreateEstimateTest(
    //     false,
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
    //     false,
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
    //     false,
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
    //     false,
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
    //     false,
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
    //     false,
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
    //     false,
    //     estimate,
    //     ResultType.InvalidDateFormat,
    //     null,
    //     CommonResources.DateFormatUSEn
    //   );
    // });

    // No longer get an error for this

    // it('Yesterday', async () => {
    //   const estimate = new Estimate(_estimate);
    //   estimate.BidDate = _dateHandler.GetDate(-1);
    //   await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.BidDateMinRange);
    // });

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
      await _estimatesHelper.CreateEstimateTest(false, estimate, ResultType.ValidParameters);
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
  });

  describe('Cancel button', () => {
    afterEach(async () => {
      await _itemManagerHelper.Cleanup();      
    });

    it('US customary units persisted on Cancel', async () => {
      await _leftHandMenuPage.ClickProjectsLink();
      await browser.sleep(3000);
      await _projectsPage.DoubleClickFirstProject();
      await browser.sleep(8000);
      await _estimatesPage.ClickCreateEstimateButton();
      await _createEstimatePage.ClickCancelButton();
      await _estimatesPage.ClickCreateEstimateButton();
      expect(await _createEstimatePage.GetMeasurementUnitsValue()).toBe(CommonResources.USCustomaryUnits);
    });

    it('Cancel', async () => {
      await _leftHandMenuPage.ClickProjectsLink();
      await browser.sleep(3000);
      await _projectsPage.DoubleClickFirstProject();
      await browser.sleep(8000);
      await _estimatesPage.ClickCreateEstimateButton();
      await _createEstimatePage.ClickCancelButton();
      expect(await new EventHandler().IsElementInvisible(_createEstimatePage.CreateEstimatePopup)).toBe(true);
    });
  });
});
