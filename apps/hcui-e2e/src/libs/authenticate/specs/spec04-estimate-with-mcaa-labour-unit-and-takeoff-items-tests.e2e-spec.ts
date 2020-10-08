import { login } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";
import { editEstimate, deleteEstimate, createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { CreateEstimatePopUpPage, EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { SeedDataUtils } from "../../summary/pricedItems/utils/seed-data.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../summary/pricedItems/pages/priced-items.page";
import { Estimate } from "../../summary/pricedItems/utils/models/estimate.model";
import { McaaAuthenticationFailPage } from "../pages/mcaa-authentication-fail.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { addSystems } from "../../systems/utils/add-system-helper.util";
import { setDrawingScale } from "../../takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../common/utils/navigation-helper.util";
import { addTakeoffItem } from "../../ticksheet/utils/upload-takeoff-item-helper.util";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { SystemsPage } from "../../systems/pages/systems.page";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";

describe('Spec04 - Estimates awith MCAA labor unit and MCAA Authentication tests', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();
  const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const mcaaAuthenticationFailPage = new McaaAuthenticationFailPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const estimatesPage = new EstimatesPage();
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const takeoffPage = new TakeoffPage();
  const pricedItemsPage = new PricedItemsPage();
  const estimateSetupPage = new EstimateSetupPage();
  const estimateName = generateUniqueName('EstimateWithMCAALabor');
  const drawingName = 'E1.1 - Trimble WCO';

  beforeAll(async (done) => {
    await login();
    await indexPage.clickUserSettingsButton();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('56A3D6EFC7D3D75F0C99E68688888888');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    await mcaaAuthenticationPassPage.clickBackToEstimating();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 - ensure that takeoff items with correct labor unit and values are created for an estimate with mcaa labor unit', async () => {
    await createNewEstimate(estimateName, EstimateLaborUnits.MCAALabor, EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.uploadSingleFile(drawingName);
    await secondaryNavigationPage.clickSystemsLink();
    await addSystems(['Chilled Water (Return)']);
    await systemsPage.clickBeginTakeoffButton();
    await browser.sleep(1500);
    await setDrawingScale([drawingName]);
    await navigateToTicksheetPage();
    await browser.sleep(1500);
    await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 189);
    await takeoffPage.navigateToSummaryPage();   
    expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual(['0.070']);
    await secondaryNavigationPage.clickEstimateLink(estimateName);
  });

  it('Test02 - ensure that mcaa labor unit is retained when mcaa token is expired or invalid for a user', async () => {
    await indexPage.clickUserSettingsButton();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('06BCB5FC54BD4C06B2FBF03D71FCC037');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    await mcaaAuthenticationFailPage.clickContinueWithoutMcaaButton();

    await editEstimate(estimateName);
    expect(await createEstimatePopUpPage.getSelectedLaborUnit()).toEqual('MCAA Labor');
    await createEstimatePopUpPage.createEstimatePopup.click();
    await createEstimatePopUpPage.cancelEstimate();

    await estimatesPage.clickOnEstimate(estimateName);
    await navigateToSummaryPage();
    expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual(['0.070'])
  });
});

