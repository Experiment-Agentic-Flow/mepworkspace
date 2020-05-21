import { browser } from 'protractor/built';
import { LogonHelper } from '../../common/helpers/authentication/logon.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as InvalidLogonResources from '../../common/resources/authentication/invalid-logon.resources.json';
import * as ValidLogonResources from '../../common/resources/authentication/valid-logon.resources.json';

export var _navigationHelper: NavigationHelper = new NavigationHelper();
export var _logonHelper: LogonHelper = new LogonHelper();

describe('NextGen Estimating Logon Page', () => {
  let isLoggedIn = false;

  beforeEach(async () => {
    if (isLoggedIn) {
      await _navigationHelper.Logout();
      await _navigationHelper.LogonPage();
    } else {
      await _navigationHelper.LogonPage();
    }
  });

  it('Test01 Logon to NextGen Estimating with valid credentials', async () => {
    try {
      await _logonHelper.Logon(ValidLogonResources.EmailAddress, ValidLogonResources.Password);
      expect(await browser.getTitle()).toBe(ValidLogonResources.ExpectedResult);
    } finally {
      isLoggedIn = true;
    }
  });

  it('Test02 Logon to NextGen Estimating with invalid credentials', async () => {
    try {
      await _logonHelper.Logon(InvalidLogonResources.EmailAddress, InvalidLogonResources.Password);
      expect(await browser.getTitle()).toBe(InvalidLogonResources.ExpectedResult);
    } finally {
      isLoggedIn = false;
    }
  });
});
