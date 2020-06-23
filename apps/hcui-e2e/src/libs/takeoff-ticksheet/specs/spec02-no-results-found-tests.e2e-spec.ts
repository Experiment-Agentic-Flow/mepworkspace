import { generateUniqueName } from "../../common/utils/name-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { addSystems } from "../../systems/utils/add-system-helper.util";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { setDrawingScale } from "../../takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage} from "../../common/utils/navigation-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { SearchAndCreateNewItemPopUpPage } from "../pages/searchAndCreateNewItemPopUp.page";
import { searchText } from "../utils/content-search.util";

describe('Spec02 - No results found tests', () => {
  const estimateName = generateUniqueName('NoResultsFoundTests');
  const systemsPage = new SystemsPage();
  const estimateSetupPage = new EstimateSetupPage();
  const drawingsPage = new DrawingsPage();
  const ticksheetPage = new TicksheetPage();
  const takeoffPage = new TakeoffPage();
  const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();
  const drawingName = 'E1.1 - Trimble WCO';

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.uploadSingleFile(drawingName);
    await estimateSetupPage.clickSystemsLink();
    await addSystems(['Hot water - Uk']);
    await systemsPage.clickBeginTakeoffButton();
    await setDrawingScale([drawingName]);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that "No results found" text is displayed when no results are found - takeoff page', async () => {
    await takeoffPage.openSearchAndCreateItemPopUp();
    await searchText('zzzzzzzz',false);
    expect(await searchAndCreateNewItemPopUpPage.isNoSearchResultDisplayed()).toBeTruthy();
  })

  it('Test02 ensure that "No results found" text is not displayed when results are found - takeoff page', async () => {
    await searchText('Pipe',false);
    expect(await searchAndCreateNewItemPopUpPage.isNoSearchResultDisplayed()).toBeFalsy();
    await searchAndCreateNewItemPopUpPage.cancelSearch();
  })

  it('Test03 ensure that "No results found" text is displayed when no results are found - ticksheet page', async () => {
    await navigateToTicksheetPage();
    await ticksheetPage.openSearchAndCreateItemPopUp();
    await searchText('zzzzzzzzz',false);
    expect(await searchAndCreateNewItemPopUpPage.isNoSearchResultDisplayed()).toBeTruthy();
  })

  it('Test04 ensure that "No results found" text is not displayed when results are found - ticksheet page', async () => {
    await searchText('Pipe',false);
    expect(await searchAndCreateNewItemPopUpPage.isNoSearchResultDisplayed()).toBeFalsy();
    await searchAndCreateNewItemPopUpPage.cancelSearch();
  })
})





