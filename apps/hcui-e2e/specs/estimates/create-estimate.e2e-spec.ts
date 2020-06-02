import { Estimate } from '../../common/data-setup/estimates/estimate';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import { FirstEstimatesHelper } from '../../common/helpers/estimates/first-estimates.helper';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';

describe('Create estimate after Create First Estimate has been created', () => {
  let _navigationHelper = new NavigationHelper();
  let _estimate = new Estimate();
  let _headerPage = new HeaderPage();
  let _estimatesHelper = new EstimatesHelper();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.Estimates();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
    await new FirstEstimatesHelper().CreateFirstEstimate(_estimate);
  });
  beforeEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    await new EstimatesPage().ClickCreateEstimateButton();
  });
  afterAll(async () => {
    await _estimatesHelper.DeleteEstimate(_estimate.EstimateName);
  });

  describe('Happy Path', () => {
    it('Create new estimate - Valid Parameters', async () => {
      let estimate = await _estimatesHelper.InitializeEstimate(_estimate);
      try {
        await _estimatesHelper.CreateEstimate(estimate);
        await expect(await _headerPage.GetEstimateName()).toBe(estimate.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });
});
