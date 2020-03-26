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
import { navigateToEstimatesPage, navigateToCustomerPage, navigateToEULAPage, navigateToRegionPage } from "../../../src/libs/common/utils/navigation-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { searchData } from "../../../test-data/search-data/search-data";
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";
import { RegionPage } from '../../region-selection/pages/region.page';
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";

describe('Verify UK Login Create Estimate,Systems and Search,Direct Labour,Contract Management Link', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK login e2e');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const searchPage = new SearchPage();
  const regionPage = new RegionPage();
  const userSettingsPage = new UserSettingsPage();
  const honeycombIndexPage = new HoneycombIndexPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const takeoffPage = new TakeoffPage();
  const closeoutPage = new CloseoutPage();
  const closeoutDirectLabourPage = new CloseoutDirectLaborPage();
  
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

  it('Test04 Ensure default text message and US building data search (Imperial) is not displayed in Search screen', async () => {
    await addSystemAndNavigateToTakeOff();
    await openSearchWindow();
    await searchPage.hasPageLoaded();
    expect(await searchPage.isImperialItemDisplayed()).toBe(false);
    expect(await searchPage.defaultTextMessages.getText()).toContain(searchData.defaultTextMessages.defaultGridText);
    await searchPage.cancelButton.click();
  }); 

  it('Test05 Ensure burden,fringe and total column not displayed in direct labour screen - Average Crew Rate', async () => {
    await takeoffPage.navigateToCloseoutPage();
    await closeoutPage.clickDirectLaborStartButton();
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(0);
  }); 

  it('Test06 Ensure burden,fringe and total column not displayed in direct labour screen - Calculated Crew Rate', async () => {
    await closeoutDirectLabourPage.clickRateTableDropdown();
    await closeoutDirectLabourPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(0);
  }); 

  it('Test07 Ensure Contract Management Link is available for UK user', async () => {
    await honeycombIndexPage.clickUserSettingsButton();
    expect(await userSettingsPage.isContractManagementDisplayed()).toBe(true);
  });

  it('Test08 Ensure TruEst Logo and browser title are removed in EULA page', async () => {
    await navigateToEULAPage();
    expect(await secondaryNavigationPage.isTruEstLogoDisplayed()).toBe(false);
    expect(await secondaryNavigationPage.getBrowserTitle()).toEqual("Trimble");
  });

  it('Test09 Ensure TruEst Logo and browser title are removed in Customer page', async () => {
    await navigateToCustomerPage();
    expect(await secondaryNavigationPage.isTruEstLogoDisplayed()).toBe(false);
    expect(await secondaryNavigationPage.getBrowserTitle()).toEqual("Trimble");
  });

  it('Test10 Ensure TruEst Logo and browser title are removed in Region page', async () => {
    await navigateToRegionPage();
    expect(await secondaryNavigationPage.isTruEstLogoDisplayed()).toBe(false);
    expect(await secondaryNavigationPage.getBrowserTitle()).toEqual("Trimble");
    expect(await regionPage.getRegionDescriptionTextMessage()).toEqual(stringLocalisationData.region.description);
  });

  it('Test11 Ensure TruEst Logo and browser title are not removed in Estimates page', async () => {
    await navigateToEstimatesPage();
    expect(await secondaryNavigationPage.isTruEstLogoDisplayed()).toBe(true);
    expect(await secondaryNavigationPage.getBrowserTitle()).toEqual("TruEst");
  });

  it('Test12 Ensure Contract Management Link takes us to respective URL', async () => {
    await honeycombIndexPage.clickUserSettingsButton();
    await userSettingsPage.clickContractManagementLink();
    expect(await userSettingsPage.verifyContractManagementLink()).toBe(true);
  });

  afterAll(async (done) => {
    await browser.refresh();
    await logout();
    await login();
    await deleteEstimate(estimateName);
    done();
  });

}); 
