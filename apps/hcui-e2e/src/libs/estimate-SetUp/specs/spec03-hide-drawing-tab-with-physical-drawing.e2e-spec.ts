import { browser } from "protractor";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { async } from "@angular/core/testing";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { SystemsPage } from "../../systems/pages/systems.page";
import { ManageDrawingListPage } from "../../ticksheet/pages/manageDrawingList.page";

describe('spec03 - Hide Drawing Tab from Estimate set-up when physical drawing present', () => {
  const estimateName = generateUniqueName('RedirectToTicksheetTest');
  const ticksheetPage = new TicksheetPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const drawingsPage = new DrawingsPage();
  const systemPage = new SystemsPage();
  const manageDrawingListPage = new ManageDrawingListPage();


  beforeAll(async (done) => {
    await browser.waitForAngularEnabled();
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.clickContinueWithoutDrawingsLink();
    await systemPage.clickBeginTakeoffButton();
    await ticksheetPage.clickDrawingDropDown();
    await ticksheetPage.clickManageDrawingsListOption();
    await manageDrawingListPage.clickAddDrawing();
    await manageDrawingListPage.enterDrawingName("Test Drawing");
    await manageDrawingListPage.clickSaveButton();
    done();


  })
  it('Test 1 - Ensure that drawing link is not under Estimate set-up with physical drawings', async () => {
    await ticksheetPage.clickMenuButton();
    await ticksheetPage.clickEstimateSetUpLink();
    await expect(browser.getCurrentUrl()).toBe(browser.baseUrl + '/estimate-setup/scheduleitems');

  })

  it("Test 2 - Ensure that manually typing the drawing URL navigate to the correct link", async() => {
    await browser.get(browser.baseUrl + '/drawings');
    await expect(browser.getCurrentUrl()).toBe(browser.baseUrl + '/ticksheet');

  })

  it("Test 3 - Ensure that manually typing the drawing URL navigate to the correct link", async() => {
    await browser.get(browser.baseUrl + '/estimate-setup/drawings');
    await expect(browser.getCurrentUrl()).toBe(browser.baseUrl + '/estimate-setup/scheduleitems');

  })

})