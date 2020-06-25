import { LogonHelper } from '../../common/helpers/authentication/logon.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import * as InvalidLogonResources from '../../common/resources/authentication/invalid-logon.resources.json';
import * as ValidLogonResources from '../../common/resources/authentication/valid-logon.resources.json';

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
      await _logonHelper.LogonTest(ValidLogonResources.EmailAddress, ValidLogonResources.Password);
      expect(await _logonHelper.VerifyLogon()).toEqual(ValidLogonResources.ExpectedResult);
    } finally {
      isLoggedIn = true;
    }
  });

  it('Invalid credentials', async () => {
    try {
      await _logonHelper.Logon(InvalidLogonResources.EmailAddress, InvalidLogonResources.Password);
      expect(await _logonHelper.VerifyInvalidLogon()).toEqual(InvalidLogonResources.ExpectedResult);
    } finally {
      isLoggedIn = false;
    }
  });
});
