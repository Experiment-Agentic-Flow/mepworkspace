import { LogonHelper } from '../../common/helpers/authentication/logon.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as InvalidLogonResources from '../../common/resources/authentication/invalid-logon.resources.json';
import * as ValidLogonResources from '../../common/resources/authentication/valid-logon.resources.json';
import { browser } from 'protractor/built';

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

  it('Valid credentials', async () => {
    try {
      await _logonHelper.LogonTest(browser.params.regionLogin.email, browser.params.regionLogin.password);
      expect(await _logonHelper.VerifyLogon()).toEqual(ValidLogonResources.ExpectedResult);
    } finally {
      isLoggedIn = true;
    }
  });
});
