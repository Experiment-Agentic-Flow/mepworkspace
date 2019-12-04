import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";

describe('Spec01 - Cancel MCAA Authentication test', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    done();
  })

  it('Test01 ensure that mcaa authentication can be cancelled', async () => {
    await indexPage.clickUserSettingsButton();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.cancelMcaaAuthentication();
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });
})