import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { McaaAuthenticationFailPage } from "../pages/mcaa-authentication-fail.page";
import { clickCreateEstimateOrCreateFirstEstimateButton } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { CreateEstimatePopUpPage } from "../../estimates/pages/create-estimate-pop-up.page";

describe('MCAA Authentication Fail Tests', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();
  const mcaaAuthenticationFailPage = new McaaAuthenticationFailPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled(false);
    await loginIfUserIsNotAlreadyLoggedIn();
    done();
  })

  it('Test01 ensure that mcaa authentication fails when wrong key is entered', async () => {
    await indexPage.clickUserSettingsButton();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('06BCB5FC54BD4C06B2FBF03D71FCC037');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    expect(await mcaaAuthenticationFailPage.isMcaaAuthenticationFailedPageTitleDisplayed()).toBeTruthy();
  });

  it('Test02 ensure that try again button displays enter mcaa token pop up dialogue', async () => {
    await mcaaAuthenticationFailPage.clickTryAgainButton();
    expect(await enterMcaaTokenPopUpPage.isEnterMcaaPageTitleDisplayed()).toBeTruthy();
    await enterMcaaTokenPopUpPage.enterMcaaToken('06BCB5FC54BD4C06B2FBF03D71FCC037');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
  });

  it('Test03 ensure that continue without mcaa redirects user to estimates page', async () => {
    await mcaaAuthenticationFailPage.clickContinueWithoutMcaaButton();
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });

  it('Test04 ensure that new mcaa labor unit is not available for creating new estimates when token is expired / invalid for the user', async () => {
    await clickCreateEstimateOrCreateFirstEstimateButton();
    await createEstimatePopUpPage.clickLaborUnitsComboBox();
    expect(await createEstimatePopUpPage.isMcaaLaborUnitDisplayed()).toBeFalsy();
    await createEstimatePopUpPage.cancelEstimate();
  });
});

