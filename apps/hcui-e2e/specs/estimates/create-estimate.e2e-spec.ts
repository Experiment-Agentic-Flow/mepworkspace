import { Estimate } from '../../common/data-setup/estimates/estimate';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { FirstEstimatesHelper } from '../../common/helpers/estimates/first-estimates.helper';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';

export var _navigationHelper: NavigationHelper = new NavigationHelper();

describe('Create estimate', () => {
  const _estimate = new Estimate();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().EstimatesPage();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
    await new FirstEstimatesHelper().CreateFirstEstimate(_estimate);
  });

  // it('Test01 Create new estimate', async () => {
  //   await new EstimateHelper().findUserName();
  //   await expect(await new HeaderPage().getEstimateName()).toBe(await EstimateHelper.estimateName);
  // });

  it('Test01 Create new estimate', async () => {
    try {
      // create estimate
      // Verify
    } finally {
      // delete estimate
    }
  });
});
