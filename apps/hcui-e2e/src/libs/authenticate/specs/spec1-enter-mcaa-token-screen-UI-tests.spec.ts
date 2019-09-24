import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";

describe('Enter MCAA Token Pop Up UI Tests', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled(false);
    await loginIfUserIsNotAlreadyLoggedIn();
    done();
  })

  it('Test 1 - ensure that mcaa authentication can be cancelled', async () => {
    await indexPage.userSettings.click();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.cancelMcaaAuthentication();
    expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });

  it('Test 2 - ensure that save button is not activated until authentication key of correct length is not entered', async () => {
    await indexPage.userSettings.click();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('1234567890123456789012345678901');
    expect(enterMcaaTokenPopUpPage.isSaveMcaaAuthenticationButtonClickable()).toBeFalsy();
    await enterMcaaTokenPopUpPage.cancelMcaaAuthentication();
  });
})