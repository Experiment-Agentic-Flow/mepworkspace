import { DrawingsPage } from "../../pages/drawings.page";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { browser } from "protractor";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { addChilledWaterSupplySystem } from "../../../systems/utils/add-system-helper.util";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { browserWaitUntilElementIsClickable } from "../../../common/utils/browser-wait-helper.util";
import { async } from "@angular/core/testing";

fdescribe('New Menu Items', () => {
  const drawingsPage = new DrawingsPage();
  const estimateName = generateUniqueName('RedirectToTicksheetTest');
  const estimatesPage = new EstimatesPage();
  const ticksheetPage = new TicksheetPage();
  const systemsPage = new SystemsPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled();
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName);
    done();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

  it('Test 1 - Ensure that Estimate set-up is displayed on Drawings Page', async () => {
    expect(await secondaryNavigationPage.isEstimateSetUpLinkDisplayed()).toBeTruthy();
  });


  it('Test 2 - Ensure that Estimate set-up is displayed on Take-off Page under Menu', async () => {
    await secondaryNavigationPage.clickTakeoffLink();
    await browserWaitUntilElementIsClickable(ticksheetPage.menuButton, 120000);
    expect(await ticksheetPage.isEstimateSetUpLinkDisplayed()).toBeTruthy();

  });


});
