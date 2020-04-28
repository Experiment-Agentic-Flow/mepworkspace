import { browser, ExpectedConditions } from 'protractor'
import { loginWithoutRegion, logout, selectCustomer } from '../../../src/libs/authenticate/utils/login-helper.util';
import { RegionPage, Region } from "../../region-selection/pages/region.page";
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { browserWaitUntilVisibilityOf } from '../../../src/libs/common/utils/browser-wait-helper.util';

describe('Verify Region based on multiple customers', () => {
  const regionPage = new RegionPage();
  const estimatesPage = new EstimatesPage();

  beforeAll(async (done) => {
    await loginWithoutRegion(browser.params.login.customerName1, true);
    await browser.wait(ExpectedConditions.urlIs(browser.baseUrl + '/region'), 30000);
    await logout();
    await loginWithoutRegion(browser.params.login.customerName);
    await regionPage.selectRegion(Region.UK);
    await regionPage.clickContinueButton();
    await browserWaitUntilVisibilityOf(estimatesPage.createEstimateButton,30000);
    //await browser.wait(ExpectedConditions.urlIs(browser.baseUrl + '/estimates'), 30000);
    await estimatesPage.navigate();
    done();
  });
  it('Test01 Ensure direct navigation to customers screen through URL navigates to region screen', async () => {
    await browser.get(browser.baseUrl + '/customers');
    await selectCustomer(true);
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/region');
  });
  afterAll(async (done) => {
    await regionPage.clearAllStorageAndCookies();
    await logout();
    done();
  });

});
