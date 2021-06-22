import { browser } from 'protractor/built';
import { LogonHelper } from '../../common/helpers/authentication/logon.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as ValidLogonResources from '../../common/resources/authentication/valid-logon.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';

describe('NextGen Estimating Logon Page', () => {
  const _logonHelper = new LogonHelper();
  const _navigationHelper = new NavigationHelper();
  let isLoggedIn = false;

  beforeEach(async () => {
    if (isLoggedIn) {
      await _navigationHelper.Logout();
      await _navigationHelper.Logon();
    } else {
      await _navigationHelper.Logon();
    }
  });

  afterAll(async () => {
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  it('Valid credentials', async () => {
    try {
      await _logonHelper.LogonTest(browser.params.regionLogin.email, browser.params.regionLogin.password);
      expect(await _logonHelper.VerifyLogon()).toEqual(ValidLogonResources.ExpectedResult);
    } finally {
      isLoggedIn = true;
    }
  });
});
