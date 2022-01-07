import { browser } from 'protractor/built';
import { HeaderPage } from '../../page-models/header.page';
import { LoadingPage } from '../../page-models/loading.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';




describe('Logon to LC Next and verify Estimates page is displayed', () => {
  const _headerPage = new HeaderPage();

  beforeAll(async () => {
    await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    await new LoadingPage().WaitForInvisibleBusyBackground();
    await _headerPage.ClickUserSettingsButton();
  });

  it('should verify Company Name', async () => {
    expect(await _headerPage.GetCompanyName()).toBe('LCC Protractor');
  });

  it('should verify User Name', async () => {
    expect(await _headerPage.GetUserName()).toBe('LCC Protractor');
  });
});
