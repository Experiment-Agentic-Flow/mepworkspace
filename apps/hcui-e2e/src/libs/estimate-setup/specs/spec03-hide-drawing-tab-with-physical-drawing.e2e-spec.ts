import { browser } from "protractor";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { SystemsPage } from "../../systems/pages/systems.page";
import { ManageDrawingListPage } from "../../ticksheet/pages/manageDrawingList.page";
import { navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";
import { openManageDrawingsDialogue, addPhysicalDrawings } from "../../drawings/utils/physical-drawing-helper.util";
import { EstimateSetupPage } from "../pages/estimate-setup.page";

describe('Spec03 - Hide Drawing Tab from Estimate Setup when physical drawing present', () => {
  const estimateName = generateUniqueName('HideDrawingsTabWhenPhysicalDrawingPresent');
  const ticksheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const systemPage = new SystemsPage();
  const estimateSetupPage = new EstimateSetupPage();
  const manageDrawingListPage = new ManageDrawingListPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.clickContinueWithoutDrawingsLink();
    await navigateToTicksheetPage();
    await addPhysicalDrawings('TestDrawing');
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

  it('Test01 ensure that drawings link is not under Estimate Setup when physical drawing is present', async () => {
    await ticksheetPage.clickMenuButton();
    await ticksheetPage.clickEstimateSetUpLink();
    expect(await browser.getCurrentUrl()).toBe(browser.baseUrl + '/estimate-setup/scheduleitems');
  })

  it('Test02 ensure that manually typing the drawings URL navigate to the correct link', async () => {
    await browser.get(browser.baseUrl + '/estimate-setup/drawings');
    expect(await browser.getCurrentUrl()).toBe(browser.baseUrl + '/estimate-setup/scheduleitems');
  })

  it('Test03 ensure that manually typing the drawings URL navigates to the correct link', async () => {
    await browser.get(browser.baseUrl + '/estimate-setup/drawings');
    expect(await browser.getCurrentUrl()).toBe(browser.baseUrl + '/estimate-setup/scheduleitems');
  })

  it('Test04 ensure that when all physical drawings are deleted, drawings tab reappears', async () => {
    await navigateToTicksheetPage();
    await openManageDrawingsDialogue();
    await manageDrawingListPage.deleteDrawing(0);
    await manageDrawingListPage.clickSaveButton();
    await ticksheetPage.clickMenuButton();
    await ticksheetPage.clickEstimateSetUpLink();
    expect(await estimateSetupPage.isDrawingsTabPresent()).toBeTruthy();
  })
})