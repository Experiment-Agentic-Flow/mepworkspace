import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token-pop-up.page";
import { McaaAuthenticationFailPopUpPage } from "../pages/mcaa-authentication-fail-pop-up.page";

describe('MCAA Authentication Fail Tests', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();
  const mcaaAuthenticationFailPopUpPage = new McaaAuthenticationFailPopUpPage();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled(false);
    await loginIfUserIsNotAlreadyLoggedIn();
    done();
  })

  it('Test 1 - ensure that mcaa authentication fails when wrong key is entered', async () => {
    await indexPage.userSettings.click();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('FAIL5678901234567890123456789012');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    expect(mcaaAuthenticationFailPopUpPage.mcaaAuthenticationFailedPopUpTitle.isDisplayed()).toBeTruthy();
  });

  it('Test 2 - ensure that try again button displays enter mcaa token pop up dialogue', async () => {
    await mcaaAuthenticationFailPopUpPage.clickTryAgainButton();
    expect(enterMcaaTokenPopUpPage.enterMcaaPopUpTitle.isDisplayed()).toBeTruthy();
    await enterMcaaTokenPopUpPage.enterMcaaToken('FAIL5678901234567890123456789012');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
  });

  it('Test 3 - ensure that continue without mcaa redirects user to estimates page', async () => {
    await mcaaAuthenticationFailPopUpPage.clickContinueWithoutMcaaButton();
    expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });

});

