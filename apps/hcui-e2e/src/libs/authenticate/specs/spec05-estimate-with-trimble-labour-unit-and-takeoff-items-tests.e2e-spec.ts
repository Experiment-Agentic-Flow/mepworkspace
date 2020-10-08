import { login } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";
import { editEstimate, deleteEstimate, createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { CreateEstimatePopUpPage, EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../summary/pricedItems/pages/priced-items.page";
import { McaaAuthenticationFailPage } from "../pages/mcaa-authentication-fail.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { addSystems } from "../../systems/utils/add-system-helper.util";
import { setDrawingScale } from "../../takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../common/utils/navigation-helper.util";
import { addTakeoffItem } from "../../ticksheet/utils/upload-takeoff-item-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";

describe('Spec05 - Estimates with Trimble labor unit and MCAA authentication tests', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();
  const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const mcaaAuthenticationFailPage = new McaaAuthenticationFailPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const estimatesPage = new EstimatesPage();
  const pricedItemsPage = new PricedItemsPage();
  const systemsPage = new SystemsPage();
  const drawingsPage = new DrawingsPage();
  const estimateSetupPage = new EstimateSetupPage();
  const estimateName = generateUniqueName('EstimateWithTrimbleLabor');
  const drawingName = 'E1.1 - Trimble WCO';
  
  beforeAll(async (done) => {
    await login();
    await indexPage.userSettings.click();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('56A3D6EFC7D3D75F0C99E68688888888');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    await mcaaAuthenticationPassPage.clickBackToEstimating();

    await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.uploadSingleFile(drawingName);
    await secondaryNavigationPage.clickSystemsLink();
    await addSystems(['Chilled Water (Return)']);
    await systemsPage.clickBeginTakeoffButton();
    await setDrawingScale([drawingName]);
    await navigateToTicksheetPage();
    await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 189);
    await navigateToSummaryPage();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 - ensure that takeoff items with correct labor unit and values are created for an estimate with mcaa labor unit', async () => {
    await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual(['0.053']);
    await secondaryNavigationPage.clickEstimateLink(estimateName);
  });

  it('Test02 - ensure that trimble labor unit is retained when mcaa token is expired or invalid for a user', async () => {
    await indexPage.clickUserSettingsButton();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('06BCB5FC54BD4C06B2FBF03D71FCC037');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    await mcaaAuthenticationFailPage.clickContinueWithoutMcaaButton();

    await editEstimate(estimateName);
    expect(await createEstimatePopUpPage.getSelectedLaborUnit()).toEqual('Trimble Labor');
    await createEstimatePopUpPage.createEstimatePopup.click();
    await createEstimatePopUpPage.cancelEstimate();

    await estimatesPage.clickOnEstimate(estimateName);
    await navigateToSummaryPage();
    expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual(['0.053'])
  });
});

