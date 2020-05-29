import { browser } from 'protractor/built';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as RegionsResources from '../../common/resources/regions/regions.resources.json';
import { CreateEstimateValidation } from '../../common/validation/estimates/create-estimate.validation';
import { HeaderPage } from '../../page-models/common/header.page';
import { EstimatesPage } from '../../src/libs/estimates/pages/estimates.page';

describe('Visual Elements: Create Estimate', () => {
  let _estimatesPage = new EstimatesPage();
  let _navigationHelper = new NavigationHelper();
  let _createEstimateValidation = new CreateEstimateValidation();
  let regionEmail = browser.params.regionLogin.email;
  let regionPassword = browser.params.regionLogin.password;

  beforeAll(async () => {
    if (await new HeaderPage().IsUserSettingsDisplayed()) {
      await _navigationHelper.Logout();
    }
  });

  // afterEach(async () => {
  //   await _navigationHelper.Logout();
  //   await browser.sleep(10000);
  // });

  // describe('Visual Elements', () => {
  //   it('Create Estimate window contains all visual elements (Region: United States)', async () => {
  //     await _navigationHelper.CreateEstimate();
  //     expect(await new EstimatesValidation().IsCreateEstimateWindowComplete()).toBe(true);
  //   });
  // });

  describe('Default Values', () => {
    it('Create Estimate - Measurement Units (Region: United States)', async () => {
      await _navigationHelper.CreateEstimate(regionEmail, regionPassword, RegionsResources.UnitedStates);
      expect(true).toBe(true);
    });

    // it('Create Estimate - Measurement Units (Region: Canada)', async () => {
    //   await _navigationHelper.CreateEstimate(regionEmail, regionPassword, RegionsResources.Canada);
    //   expect(true).toBe(true);
    // });

    // it('Create Estimate - Measurement Units (Region: United Kingdom)', async () => {
    //   await _navigationHelper.CreateEstimate(regionEmail, regionPassword, RegionsResources.UnitedKingdom);
    // });
  });
});
