import { browser } from 'protractor/built';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { HoneycombIndexPage } from '../../../hcui-e2e/src/app/pages/honeycomb-index.page';
import { EventHandler } from '../../../hcui-e2e/common/handlers/event-handler';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';

describe('Logon to LC Next and verify Estimates page is displayed', () => {
  const _headerPage = new HeaderPage();
  const _navigationHelper = new NavigationHelper();
  const _honeycombIndexPage = new HoneycombIndexPage();
  const _estimateHelper = new EstimatesHelper();
  const _eventHandler = new EventHandler();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    };
    //else {
    //   await _navigationHelper.Logout();
    //   await browser.sleep(5000);
    //   await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    // }
    await _estimateHelper.DeleteAllEstimates();
    await _honeycombIndexPage.clickUserSettingsButton();
  });

  it('should verify Company Name', async () => {
    expect(await _eventHandler.GetElementText(_headerPage.CompanyName)).toBe('LCC Protractor');
  });

  it('should verify User Name', async () => {
    expect(await _eventHandler.GetElementText(_headerPage.UserName)).toBe('LCC Protractor');
  });
});
