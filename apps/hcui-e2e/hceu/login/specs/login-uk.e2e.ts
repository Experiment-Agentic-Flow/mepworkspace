import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimate, deleteEstimate,clickCreateEstimateOrCreateFirstEstimateButton } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { SearchPage } from '../../../src/libs/search/pages/search.page';
import { TakeoffPage } from '../../../src/libs/takeoff/pages/takeoff.page';
import { TicksheetPage } from '../../../src/libs/ticksheet/pages/ticksheet.page';
import { CreateEstimatePopUpPage,EstimateMeasurementUnits,EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";

describe('Verify UK Login Create Estimate,Systems and Search', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK login e2e');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const searchPage = new SearchPage();
  const takeoffPage = new TakeoffPage();
  const ticksheetPage = new TicksheetPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  
  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    done();
  });

  it('Test 001 Ensure labour units drop down not displayed in create estimate screen', async () => {
    await estimatesPage.navigate();
    await clickCreateEstimateOrCreateFirstEstimateButton();
    expect(await estimatesPage.isLabourUnitsDisplayed()).toBe(false);
  });

  it('Test 002 Ensure measurement units radio buttons are not displayed in create estimate screen', async () => {
    expect(await estimatesPage.isMeasurementUnitsDisplayed()).toBe(false);
    await createEstimatePopUpPage.cancelEstimate();
  });

  it('Test 003 Ensure default US systems not displayed in systems screen', async () => {
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    expect(await systemsPage.isUSDefaultSystemsDisplayed()).toBe(false);
  });

  it('Test 004 - Ensure US building data search (Imperial) is not displayed in Search screen', async () => {
    await systemsPage.clickBeginTakeoffButton();
    await takeoffPage.hasPageLoaded();
    await ticksheetPage.clickStartTakeoffButton();
    await searchPage.openSearchWindowBeforeSelectingPicklist();
    await searchPage.hasPageLoaded();
    expect(await searchPage.isImperialItemDisplayed()).toBe(false);
    await searchPage.cancelButton.click();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });
  
}); 
