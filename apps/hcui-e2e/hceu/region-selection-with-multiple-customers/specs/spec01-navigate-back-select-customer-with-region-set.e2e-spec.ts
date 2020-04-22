import { browser,ExpectedConditions } from 'protractor'
import { loginWithoutRegion, logout, selectCustomer } from '../../../src/libs/authenticate/utils/login-helper.util';
import { RegionPage, Region } from "../../region-selection/pages/region.page";
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { HoneycombIndexPage } from '../../../src/app/pages/honeycomb-index.page';
import { UserSettingsPage } from '../../../src/libs/authenticate/pages/user-settings.page';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { browserWaitUntilVisibilityOf } from '../../../src/libs/common/utils/browser-wait-helper.util';

describe('Verify Region based on multiple customers', () => {
  const regionPage = new RegionPage();
  const honeycombIndexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const estimateName = generateUniqueName('Region Selection Multiple Customers');
  const estimatesPage = new EstimatesPage();

  beforeAll(async (done) => {
    await loginWithoutRegion(browser.params.login.customerName);
    await regionPage.selectRegion(Region.UK);
    await regionPage.clickContinueButton();
    await browser.manage().timeouts().setScriptTimeout(150000);
    await browser.wait(ExpectedConditions.urlIs(browser.baseUrl + '/estimates'),30000);
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await logout();
    done();
  });
  it('Test01 Ensure without selecting any region for customer1 navigate back and selecting customer2 whose region already set navigates to estimate screen', async () => {
    await loginWithoutRegion(browser.params.login.customerName1, true);
    await browser.wait(ExpectedConditions.urlIs(browser.baseUrl + '/region'),30000);
    await browser.navigate().back();
    await selectCustomer(false);
    await browser.manage().timeouts().setScriptTimeout(150000);
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });
  it('Test02 Ensure customer name in user settings', async () => {
    await estimatesPage.navigate();
    await honeycombIndexPage.clickUserSettingsButton();
    expect(await userSettingsPage.getCustomerName()).toContain(browser.params.login.customerName);
  });
  it('Test03 Ensure correct list of estimates displayed for the customer', async () => {
    await browser.refresh();
    await browser.manage().timeouts().setScriptTimeout(150000);
    await browser.wait(ExpectedConditions.urlIs(browser.baseUrl + '/estimates'),30000);
    expect(await estimatesPage.isEstimateDisplayed(estimateName)).toBe(true);
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    await regionPage.clearAllStorageAndCookies();
    await logout();
    done();
  });

});
