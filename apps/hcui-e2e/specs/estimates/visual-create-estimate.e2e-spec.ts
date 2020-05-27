import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as LogonResources from '../../common/resources/authentication/valid-logon.resources.json';
import * as RegionsResources from '../../common/resources/regions/regions.resources.json';
import { EstimatesValidation } from '../../common/validation/estimates/create-estimate.validation';
import { HeaderPage } from '../../page-models/common/header.page';
import { EstimatesPage } from '../../src/libs/estimates/pages/estimates.page';
import { browser } from 'protractor/built';

describe('Visual Elements: Create Estimate', () => {
  let _estimatesPage = new EstimatesPage();
  let _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.Logon();
    } else {
      await _navigationHelper.Logout();
    }
  });

  describe('Visual Elements', () => {
    it('Create Estimate window contains all visual elements', async () => {
      await _navigationHelper.CreateEstimate();
      expect(await new EstimatesValidation().IsCreateEstimateWindowComplete()).toBe(true);
    });
  });

  describe('Default Values', () => {
    let regionEmail = browser.params.region.email;
    let regionPassword = browser.params.region.password;

    beforeEach(async () => {
      // reset Region setting

    });

    it('Create Estimate - Measurement Units (Region: United States)', async () => {
      await _navigationHelper.CreateEstimate(regionEmail, regionPassword, RegionsResources.UnitedStates);
    });

    it('Create Estimate - Measurement Units (Region: Canada)', async () => {
      await _navigationHelper.CreateEstimate(regionEmail, regionPassword, RegionsResources.Canada);
    });

    it('Create Estimate - Measurement Units (Region: United Kingdom)', async () => {
      await _navigationHelper.CreateEstimate(regionEmail, regionPassword, RegionsResources.UnitedKingdom);
    });
  });
});
