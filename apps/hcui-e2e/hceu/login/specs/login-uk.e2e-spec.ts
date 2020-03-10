import { browser, by } from 'protractor';
import { login, logout } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimate, deleteEstimate,clickCreateEstimateOrCreateFirstEstimateButton } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { SearchPage } from '../../../src/libs/search/pages/search.page';
import { UserSettingsPage } from '../../../src/libs/authenticate/pages/user-settings.page';
import { HoneycombIndexPage } from '../../../src/app/pages/honeycomb-index.page';
import { CreateEstimatePopUpPage,EstimateMeasurementUnits,EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { openSearchWindow, addSystemAndNavigateToTakeOff } from "../../../src/libs/search/utils/search-helper.util";

describe('Verify UK Login Create Estimate,Systems and Search', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK login e2e');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const searchPage = new SearchPage();
  const userSettingsPage = new UserSettingsPage();
  const honeycombIndexPage = new HoneycombIndexPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  
  beforeAll(async (done) => {
    await login();
    done();
  });

  it('Test01 Ensure labour units drop down not displayed in create estimate screen', async () => {
    await estimatesPage.navigate();
    await clickCreateEstimateOrCreateFirstEstimateButton();
    expect(await estimatesPage.isLabourUnitsDisplayed()).toBe(false);
  });

  it('Test02 Ensure measurement units radio buttons are not displayed in create estimate screen', async () => {
    expect(await estimatesPage.isMeasurementUnitsDisplayed()).toBe(false);
    await createEstimatePopUpPage.cancelEstimate();
  });

  it('Test03 Ensure default US systems not displayed in systems screen', async () => {
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    expect(await systemsPage.isUSDefaultSystemsDisplayed()).toBe(false);
  });

  it('Test04 Ensure US building data search (Imperial) is not displayed in Search screen', async () => {
    await addSystemAndNavigateToTakeOff();
    await openSearchWindow();
    await searchPage.hasPageLoaded();
    expect(await searchPage.isImperialItemDisplayed()).toBe(false);
    await searchPage.cancelButton.click();
    await deleteEstimate(estimateName);
  }); 

  it('Test05 Ensure Contract Management Link is available for UK user', async () => {
    await honeycombIndexPage.clickUserSettingsButton();
    expect(await userSettingsPage.isContractManagementDisplayed()).toBe(true);
  });

  it('Test06 Ensure Contract Management Link takes us to respective URL', async () => {
    await honeycombIndexPage.clickUserSettingsButton();
    await userSettingsPage.clickContractManagementLink();
    expect(await userSettingsPage.verifyContractManagementLink()).toBe(true);
  });

}); 
