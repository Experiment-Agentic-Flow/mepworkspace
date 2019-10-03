import { loginIfUserIsNotAlreadyLoggedIn } from "../utils/login-helper.util";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { browser } from "protractor";
import { UserSettingsPage } from "../pages/user-settings.page";
import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { McaaAuthenticationPassPage } from "../pages/mcaa-authentication-pass.page";
import { editEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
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

describe('Estimates awith MCAA labor unit and MCAA Authentication tests', () => {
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
  const estimateName = generateUniqueName('EstimateWithMCAALabor');
  let estimate : Estimate;
  const fileName = 'E1.1 - Trimble WCO';
  const dataArray = [
    {
        id: '0',
        fittingEntryId: "184671",
        systemName: 'Chilled Water (Return)',
        materialName: 'Copper',
        manufacturerName: 'Cambridge-Lee',
        itemType: 'Pipe',
        itemName: 'Type L Hard Copper Tube PE',
        sizeId: '1',
        quantity: 189,
        unitPrice: 6.54,
        unitLabor: 0.070,
        discountMultiplier: 1.000,
        netPrice: 6.54
    },
  ]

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

  it('Test 1 - ensure that takeoff items with correct labor unit and values are created for an estimate with mcaa labor unit', async () => {    
    await seeder.login();
    estimate = await seeder.createEstimateWithMCAAUnit(estimateName, '0000110');
    await seeder.seedDataForEstimate(
        estimate,
        fileName,
        dataArray);

    await browser.refresh();
    
    await estimatesPage.clickOnEstimate(estimateName);
    await takeoffPage.clickMenuButton();
    await takeoffPage.clickSummaryLink();
    await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual(['0.070']);
    await secondaryNavigationPage.clickEstimateLink();
  });

  it('Test 2 - ensure that mcaa labor unit is retained when mcaa token is expired or invalid for a user', async () => {    
    await indexPage.userSettings.click();
    await userSettingsPage.clickMcaaTokenButton();
    await enterMcaaTokenPopUpPage.enterMcaaToken('06BCB5FC54BD4C06B2FBF03D71FCC037');
    await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
    await mcaaAuthenticationFailPage.clickContinueWithoutMcaaButton();  

    await editEstimate(estimateName);
    const laborUnitValue = await createEstimatePopUpPage.getSelectedLaborUnit();
    await expect(laborUnitValue).toEqual('MCAA Labor');
    await createEstimatePopUpPage.createEstimatePopup.click();
    await createEstimatePopUpPage.cancelEstimate();

    await estimatesPage.clickOnEstimate(estimateName);
    await takeoffPage.clickMenuButton();
    await takeoffPage.clickSummaryLink();
    await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0)).toEqual(['0.070'])
  });
});

