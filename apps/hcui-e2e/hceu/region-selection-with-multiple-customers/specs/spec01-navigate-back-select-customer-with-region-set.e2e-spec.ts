import { browser,ExpectedConditions } from 'protractor'
import { loginWithoutRegion, logout, selectCustomer } from '../../../src/libs/authenticate/utils/login-helper.util';
import { RegionPage, Region } from "../../region-selection/pages/region.page";

describe('Verify Region based on multiple customers', () => {
  const regionPage = new RegionPage();

  beforeAll(async (done) => {
    await loginWithoutRegion(browser.params.login.customerName);
    await regionPage.selectRegion(Region.UK);
    await regionPage.clickContinueButton();
    await browser.wait(ExpectedConditions.urlIs(browser.baseUrl + '/estimates'),30000);
    await logout();
    done();
  });
  it('Test01 Ensure without selecting any region for customer1 navigate back and selecting customer2 whose region already set navigates to estimate screen', async () => {
    await loginWithoutRegion(browser.params.login.customerName1, true);
    await browser.wait(ExpectedConditions.urlIs(browser.baseUrl + '/region'),30000);
    await browser.navigate().back();
    await selectCustomer(false);
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });
  afterAll(async (done) => {
    await regionPage.clearAllStorageAndCookies();
    await logout();
    done();
  });

});
