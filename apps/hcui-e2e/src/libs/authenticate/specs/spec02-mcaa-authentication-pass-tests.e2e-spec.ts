import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";
import { McaaAuthenticationFailPage } from "../pages/mcaa-authentication-fail.page";
import { clickCreateEstimateOrCreateFirstEstimateButton, editEstimate, createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { CreateEstimatePopUpPage, EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";

describe('Spec02 - MCAA Authentication Pass Tests', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();
  const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();
  const mcaaAuthenticationFailPage = new McaaAuthenticationFailPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const drawingsPage = new DrawingsPage();
  const estimateName = generateUniqueName('MCAAAuthenticatedUserEstimate');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    done();
  })

  afterAll(async (done) => {
    await indexPage.clickUserSettingsButton();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('06BCB5FC54BD4C06B2FBF03D71FCC037');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    await mcaaAuthenticationFailPage.clickContinueWithoutMcaaButton();
    done();
  })

  it('Test01 ensure that user is authenticated successfully when correct key is entered', async () => {
    await indexPage.clickUserSettingsButton();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('56A3D6EFC7D3D75F0C99E68688888888');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    expect(await mcaaAuthenticationPassPage.isMcaaAuthenticatedTitleDisplayed()).toBeTruthy();
  });

  it('Test02 ensure that user can navigate back to estimate after successful authentication', async () => {
    await mcaaAuthenticationPassPage.clickBackToEstimating();
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });

  it('Test03 ensure that mcaa token button text is changed after successful authentication', async () => {
    await indexPage.clickUserSettingsButton();
    const mcaaTokenButtonText = await userSettingsPage.mcaaTokenButton.getText();
    await expect(mcaaTokenButtonText).toEqual('Update MCAA Token');
    const expectedDate = await userSettingsPage.getCurrentdate();
    expect(await userSettingsPage.mcaaLinkDate.getText()).toEqual('Linked '+expectedDate)
  });
  
  it('Test04 ensure that new mcaa labor unit is available on Create Estimate dialogue when user is successfully authenticated', async () => {
    await clickCreateEstimateOrCreateFirstEstimateButton();
    await createEstimatePopUpPage.laborUnitsComboBox.click();
    expect(await createEstimatePopUpPage.isMcaaLaborUnitDisplayed()).toBeTruthy();
    await createEstimatePopUpPage.createEstimatePopup.click();
    await createEstimatePopUpPage.cancelEstimate();
  });

  it('Test05 ensure that new estimate with mcaa labor is saved successfully', async () => {
    await createNewEstimate(estimateName, EstimateLaborUnits.MCAALabor, EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.clickBackToEstimatesLink(estimateName);
    await editEstimate(estimateName);
    expect(await createEstimatePopUpPage.getSelectedLaborUnit()).toEqual('MCAA Labor');
    await createEstimatePopUpPage.createEstimatePopup.click();
    await createEstimatePopUpPage.cancelEstimate();
  });
});

