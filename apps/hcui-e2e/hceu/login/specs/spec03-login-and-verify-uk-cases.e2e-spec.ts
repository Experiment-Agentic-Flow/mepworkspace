import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { UserSettingsPage } from '../../../src/libs/authenticate/pages/user-settings.page';
import { HoneycombIndexPage } from '../../../src/app/pages/honeycomb-index.page';
import { navigateToEstimatesPage, navigateToCustomerPage, navigateToEULAPage, navigateToRegionPage } from "../../../src/libs/common/utils/navigation-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { RegionPage } from '../../region-selection/pages/region.page';
import { getCustomerSKU } from '../../../src/libs/authenticate/utils/region-settings-helper.util';
import { browser } from 'protractor';


describe('Verify UK Login in EULA, Cusotmers, Region and Contract Management Link', () => {
  const regionPage = new RegionPage();
  const userSettingsPage = new UserSettingsPage();
  const honeycombIndexPage = new HoneycombIndexPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  
  beforeAll(async (done) => {
    await login();
    done();
  });  

  it('Test001 Ensure TruEst Logo and browser title are removed in EULA page', async () => {
    await navigateToEULAPage();
    expect(await secondaryNavigationPage.isTruEstLogoDisplayed()).toBe(false);
    expect(await secondaryNavigationPage.getBrowserTitle()).toEqual("Trimble");
  });

  it('Test002 Ensure TruEst Logo and browser title are removed in Customer page', async () => {
    await navigateToCustomerPage();
    expect(await secondaryNavigationPage.isTruEstLogoDisplayed()).toBe(false);
    expect(await secondaryNavigationPage.getBrowserTitle()).toEqual("Trimble");
  });

  it('Test003 Ensure TruEst Logo and browser title are removed in Region page', async () => {
    await navigateToRegionPage();
    expect(await secondaryNavigationPage.isTruEstLogoDisplayed()).toBe(false);
    expect(await secondaryNavigationPage.getBrowserTitle()).toEqual("Trimble");
  });

  it('Test004 Ensure TruEst Logo and browser title are not removed in Estimates page', async () => {
    await navigateToEstimatesPage();
    expect(await secondaryNavigationPage.isTruEstLogoDisplayed()).toBe(true);
    const sku = getCustomerSKU(browser.params.login.customerName);
    if((await sku).includes("TRUEST"))
    {
        expect(secondaryNavigationPage.getBrowserTitle()).toEqual("TruEst");
    }
    else if((await sku).includes("TRIMMET"))
    {
        expect(secondaryNavigationPage.getBrowserTitle()).toEqual("Estimation");
    }
  });

  it('Test005 Ensure Contract Management Link is available for UK user', async () => {
    await honeycombIndexPage.clickUserSettingsButton();
    expect(await userSettingsPage.isContractManagementDisplayed()).toBe(true);
  });

}); 
