import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { SystemsPage, ItemLists } from "../pages/systems.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { addSystems, addNewCustomSystem } from "../utils/add-system-helper.util";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";

describe('Spec01 - Add new system Tests', () => {
  const estimateName = generateUniqueName('addNewSystemTests');
  const systemName = generateUniqueName('newSystemName');
  const systemsPage = new SystemsPage();
  const drawingsPage = new DrawingsPage();
  const ticksheetPage = new TicksheetPage();
  const estimateSetupPage = new EstimateSetupPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that a pre-defined system can be added successfully', async () => {
    await estimateSetupPage.clickSystemsLink();
    await addSystems(['Sanitary Vent']);
    expect(await systemsPage.isSystemSavedAndDisplayed('Sanitary Vent')).toBe(true);
  })

  it('Test02 ensure that a custom system can be added successfully', async () => {
    await addNewCustomSystem(systemName, ItemLists.CopperTypeL955Solder);
    expect(await systemsPage.isSystemSavedAndDisplayed(systemName)).toBe(true);
  })

  it('Test03 ensure that added item lists are avilable in ticksheet or takeoff - custom system', async () => {
    await navigateToTicksheetPage();
    await ticksheetPage.clickStartTakeoffButton();
    await ticksheetPage.clickTakeoffListSelectCell();
    expect(await ticksheetPage.isTakeoffListItemDisplayed('Copper, Type L, 95/5 Solder-'+systemName)).toBeTruthy();
  })

  it('Test04 ensure that item lists associated with added system are avilable in ticksheet or takeoff - pre-defined system', async () => {
    expect(await ticksheetPage.isTakeoffListItemDisplayed('Cast Iron, DWV, Class 100, No-Hub-Sanitary Vent')).toBeTruthy();
  })
})