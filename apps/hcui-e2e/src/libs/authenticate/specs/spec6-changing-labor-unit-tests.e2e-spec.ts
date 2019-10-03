import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";
import { editEstimate, deleteEstimate, createNewEstimateWithMCAALabor, deleteAllEstimates } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { CreateEstimatePopUpPage } from "../../estimates/pages/create-estimate-pop-up.page";
import { SeedDataUtils } from "../../summary/pricedItems/utils/seed-data.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../summary/pricedItems/pages/priced-items.page";
import { Estimate } from "../../summary/pricedItems/utils/models/estimate.model";
import { McaaAuthenticationFailPage } from "../pages/mcaa-authentication-fail.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { getEstimateIdFromLocalStorage } from "../../summary/pricedItems/utils/local-storage-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";

describe('Changing labor units and update to labor value tests', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();
  const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const mcaaAuthenticationFailPage = new McaaAuthenticationFailPage();
  const ticksheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const estimatesPage = new EstimatesPage();
  const systemsPage = new SystemsPage();
  const takeoffPage = new TakeoffPage();
  const pricedItemsPage = new PricedItemsPage();
  const estimateName = generateUniqueName('EstimateWithMCAALabor');
  const fileName = 'E1.1 - Trimble WCO';

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled(false);
    await loginIfUserIsNotAlreadyLoggedIn();
    await indexPage.userSettings.click();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('7D628005BCF44F56A3D6EFC201CDD3C9');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    await mcaaAuthenticationPassPage.clickBackToEstimating();

  
    await browser.waitForAngularEnabled(true);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  fit('Test 1 - ensure that takeoff items with correct labor unit and values are created for an estimate with mcaa labor unit', async () => {   
    await createNewEstimateWithMCAALabor(estimateName);   
    await drawingsPage.uploadSingleFile(fileName);
    await drawingsPage.clickSelectSystemButton();

    await systemsPage.clickAddSystemButton();
    await systemsPage.selectChilledWaterSupplySystem();
    await systemsPage.saveSelectedSystem();
    await systemsPage.clickBeginTakeoffButton();

    await takeoffPage.clickSetScaleEditorIcon();
    await takeoffPage.selectLastScaleInSetScaleDropDownList();
    await takeoffPage.clickSetScaleButton();
    await browser.get(browser.baseUrl + '/ticksheet');

    await ticksheetPage.clickStartTakeoffButton();
    await ticksheetPage.selectCopperTypeL955Solder();
    await ticksheetPage.selectTypeLHardCopperTubePE();

    await ticksheetPage.selectSize1();

    await ticksheetPage.clickEndTakeoffButton();

    await ticksheetPage.clickBackToEstimateButton(estimateName);

    await editEstimate(estimateName);
    await createEstimatePopUpPage.clickLaborUnitsComboBox();
    await createEstimatePopUpPage.mcaaLaborUnit.click();
    await createEstimatePopUpPage.saveEstimate();

    await estimatesPage.clickOnEstimate(estimateName);

    await takeoffPage.clickMenuButton();
    await takeoffPage.clickSummaryLink();

    await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual('0.070')
  });
});

