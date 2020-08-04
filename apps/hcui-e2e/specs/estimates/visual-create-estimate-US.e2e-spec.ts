import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CreateEstimatePage } from '../../page-models/estimates/create-estimate.page';
import { EstimatesPage } from '../../page-models/estimates/estimates.page';

describe('Default Value', () => {
  const _navigationHelper = new NavigationHelper();
  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.Estimates();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
  });

  it('Create Estimate - Measurement Units (Region: United States)', async () => {
    await new EstimatesPage().ClickCreateYourFirstEstimateButton();
    expect(await new CreateEstimatePage().GetMeasurementUnitsValue()).toBe(CommonResources.USCustomaryUnits);
  });
});
