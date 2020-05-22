import { Estimate } from '../../common/data-setup/estimates/estimate';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import { FirstEstimatesHelper } from '../../common/helpers/estimates/first-estimates.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';

export var _navigationHelper: NavigationHelper = new NavigationHelper();
export var _firstEstimateHelper: FirstEstimatesHelper = new FirstEstimatesHelper();
export var _estimatesHelper: EstimatesHelper = new EstimatesHelper();
export var _headerPage: HeaderPage = new HeaderPage();

describe('Create first estimate', () => {
  const _estimate = new Estimate();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.EstimatesPage();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
  });

  describe('Estimate Id Scenarios', () => {
    it('Test01 Create new estimate - Empty Estimate Id', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = '';
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        await expect(await _headerPage.GetEstimateName()).toBe(estimate.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Test02 Create new estimate - Negative Estimate Id', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = '-1';
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        await expect(await _headerPage.GetEstimateName()).toBe(estimate.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Test03 Create new estimate - Special Characters Estimate Id', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.SpecialCharacters;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        await expect(await _headerPage.GetEstimateName()).toBe(estimate.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Test04 Create new estimate - Leading Spaces Estimate Id', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.LeadingTrailingSpaces + estimate.EstimateId;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        await expect(await _headerPage.GetEstimateName()).toBe(estimate.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Test05 Create new estimate - Trailing Spaces Estimate Id', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = estimate.EstimateId + CommonResources.LeadingTrailingSpaces;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        await expect(await _headerPage.GetEstimateName()).toBe(estimate.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });

  describe('Bid Date Scenarios', () => {
    it('Test06 Create new estimate - Empty Bid Date', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve('');
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        await expect(await _headerPage.GetEstimateName()).toBe(estimate.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });

  describe('Happy Path', () => {
    it('Test07 Create new estimate - Valid Parameters', async () => {
      try {
        await _firstEstimateHelper.CreateFirstEstimate(_estimate);
        await expect(await _headerPage.GetEstimateName()).toBe(_estimate.EstimateName);
      } finally {
        await _estimatesHelper.DeleteEstimate(_estimate.EstimateName);
      }
    });
  });
});
