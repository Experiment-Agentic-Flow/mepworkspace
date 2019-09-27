import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";

describe('MCAA Authentication Pass Tests', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();
  const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled(false);
    await loginIfUserIsNotAlreadyLoggedIn();
    done();
  })

  it('Test 1 - ensure that user is authenticated successfully when correct key is entered', async () => {
    await indexPage.userSettings.click();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('12345678901234567890123456789012');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    expect(mcaaAuthenticationPassPage.mcaaAuthenticatedTitle.isDisplayed()).toBeTruthy();
  });

  it('Test 2 - ensure that user can navigate back to estimate after successful authentication', async () => {
    await mcaaAuthenticationPassPage.clickBackToEstimating();
    expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });

  it('Test 3 - ensure that mcaa token button text is changed after successful authentication', async () => {
    await indexPage.userSettings.click();
    const mcaaTokenButtonText = await userSettingsPage.mcaaTokenButton.getText();
    expect(mcaaTokenButtonText).toEqual('Update MCAA Token');
  });
});

