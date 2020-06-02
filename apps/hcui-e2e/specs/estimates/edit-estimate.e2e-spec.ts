import { Guid } from 'guid-typescript';
import { Estimate } from '../../common/data-setup/estimates/estimate';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import { FirstEstimatesHelper } from '../../common/helpers/estimates/first-estimates.helper';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import * as CommonResources from '../../common/resources/common.resources.json';
import { EventHandler } from '../../common/event-handler';

describe('Edit estimate', () => {
  let _navigationHelper = new NavigationHelper();
  let _estimate = new Estimate();
  let _estimatesHelper = new EstimatesHelper();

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
    it('Long alphanumeric', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = Guid.create().toString();    
      try {
        await _estimatesHelper.EditEstimate(estimate);
        await _navigationHelper.EditEstimate(estimate.EstimateName);
        expect(await new CreateEstimatePage().GetEstimateNameText()).toBe(estimate.EstimateName);
      } finally {
        await _estimatesHelper.EditEstimate(_estimate);
      }
    });
  });
});
