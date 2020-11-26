import { login } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { McaaAuthenticationFailPage } from "../pages/mcaa-authentication-fail.page";
import { clickCreateEstimateOrCreateFirstEstimateButton } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { expiredTokenErrorMessage } from "../test-data/mcaa-token-expired-test-data";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";


describe('Spec08 - Handle MCAA key expiration in creating estimates', () => {
    const indexPage = new HoneycombIndexPage();
    const userSettingsPage = new UserSettingsPage();
    const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();
    const mcaaAuthenticationFailPage = new McaaAuthenticationFailPage();
    const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();
    const estimatePage = new EstimatesPage();

    beforeAll(async (done) => {
        await login();
        await indexPage.clickUserSettingsButton();
        await userSettingsPage.clickMcaaTokenButton();
        await enterMcaaTokenPopUpPage.enterMcaaToken('56A3D6EFC7D3D75F0C99E68688888888');
        await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
        await mcaaAuthenticationPassPage.clickBackToEstimating();
        await indexPage.clickUserSettingsButton();
        await userSettingsPage.clickMcaaTokenButton();
        await enterMcaaTokenPopUpPage.enterMcaaToken('06BCB5FC54BD4C06B2FBF03D71FCC037');
        await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
        await mcaaAuthenticationFailPage.clickContinueWithoutMcaaButton();
        done();
    });

    it('Test01 ensure that appears an error message due to the key expiration', async () => {
        await clickCreateEstimateOrCreateFirstEstimateButton();
        expect(await estimatePage.tokenExpiredErrorMessage()).toContain(expiredTokenErrorMessage.ExpiredTokenErrorMessage.errorMessage);
    });

    it('Test02 ensure that the link here from the error message in creating estimate pop-up should redirect to entry page', async () => {
        await estimatePage.clickMcaaErrorMessageLink();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/mcaaauthentication');
        await enterMcaaTokenPopUpPage.cancelMcaaAuthentication();
    });

    it('Test03 ensure that an error message appear also in user settings', async () => {
        await indexPage.clickUserSettingsButton();
        expect(await mcaaAuthenticationFailPage.userSettingsMcaaErrorMessage()).toContain(expiredTokenErrorMessage.KeyExpiredErrorMessage.keyErrorMessage);
    });
    
});