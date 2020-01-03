import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { async, tick } from "@angular/core/testing";
import { browser } from "protractor";
import { createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { SystemsPage, ItemLists } from "../pages/systems.page";
import { EstimateSetUp } from "../../estimate-SetUp/Pages/estimate-setup.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { addSystems,addNewItemList } from "../../systems/utils/add-system-helper.util";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";


describe('Add new system', () => {
  const estimatesPage = new EstimatesPage();
  const TestEstimate = generateUniqueName('RedirectToTakeoffPage-BasicTests');
  const systemsPage = new SystemsPage();
  const estimateSetUp = new EstimateSetUp();
  const drawingsPage = new DrawingsPage();
  const secondaryNavigatioPage = new SecondaryNavigationPage();
  const ticksheetPage = new TicksheetPage();

  beforeAll(async (done) => {

    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(TestEstimate,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);

    done();

  })

  it('Test01 add new pre-defined system from the list', async () => {
    await drawingsPage.clickSelectSystemButton();
    await addSystems('Sanitary Vent');
    expect(await systemsPage.getRequiredSavedSystem('Sanitary Vent').isDisplayed()).toBe(true);

  })

  it('Test02 Add customised system', async () => {
    await systemsPage.addSystemButton.click();
    await addNewItemList('Test',"Copper, Type L, 95/5 Solder");
    expect(await systemsPage.getRequiredSavedSystem('Test').isDisplayed()).toBe(true);

  })

  it('Test03 Test to confirm that pre-defined system is added to Take-off list', async () => {
    await secondaryNavigatioPage.clickTakeoffLink();
    await ticksheetPage.clickStartTakeoffButton();
    const allSystems = await ticksheetPage.getAllSystemNameInPicklist();
    expect(allSystems.includes('Sanitary Vent'));

  })

  it('Test04 Test to confirm that pre-defined system is added to Take-off list', async () => {
    const allSystems = await ticksheetPage.getAllSystemNameInPicklist();
    expect(allSystems.includes('test'));

  })


})