import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";
import { editEstimate, deleteEstimate, createNewEstimate, createNewEstimateWithMCAALabor } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { CreateEstimatePopUpPage } from "../../estimates/pages/create-estimate-pop-up.page";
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
import { SystemsPage } from "../../systems/pages/systems.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";

describe('Estimates with Trimble labor unit and MCAA authentication tests', () => {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();
  const mcaaAuthenticationPassPage = new McaaAuthenticationPassPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const mcaaAuthenticationFailPage = new McaaAuthenticationFailPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const estimatesPage = new EstimatesPage();
  const seeder = new SeedDataUtils();
  const takeoffPage = new TakeoffPage();
  const pricedItemsPage = new PricedItemsPage();
  const systemsPage = new SystemsPage();
  const drawingsPage = new DrawingsPage();
  const estimateName = generateUniqueName('EstimateWithTrimbleLabor');
  let estimate: Estimate;
  const drawingName = 'E1.1 - Trimble WCO';
  const dataArray = [
    {
      id: '0',
      fittingEntryId: "5",
      systemName: 'Chilled Water (Return)',
      materialName: 'Copper',
      manufacturerName: 'Cambridge-Lee',
      itemType: 'Pipe',
      itemName: 'Type L Hard Copper Tube PE',
      sizeId: '1',
      quantity: 189,
      unitPrice: 6.54,
      unitLabor: 0.053,
      discountMultiplier: 1.000,
      netPrice: 6.54
    },
  ]

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await indexPage.userSettings.click();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('7D628005BCF44F56A3D6EFC201CDD3C9');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    await mcaaAuthenticationPassPage.clickBackToEstimating();

    await createNewEstimateWithMCAALabor(estimateName);
    await drawingsPage.uploadSingleFile(drawingName);
    await drawingsPage.clickSelectSystemButton();
    await addSystems(['Chilled Water (Return)']);
    await systemsPage.clickBeginTakeoffButton();
    await setDrawingScale([drawingName]);
    await navigateToTicksheetPage();
    await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', ' Type L Hard Copper Tube PE', '1', 189);
    await navigateToSummaryPage();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test 1 - ensure that takeoff items with correct labor unit and values are created for an estimate with mcaa labor unit', async () => {
    await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual(['0.053']);
    await secondaryNavigationPage.clickEstimateLink(estimateName);
  });

  it('Test 2 - ensure that trimble labor unit is retained when mcaa token is expired or invalid for a user', async () => {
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

