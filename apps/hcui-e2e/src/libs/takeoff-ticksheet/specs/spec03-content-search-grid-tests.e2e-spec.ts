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
import { GridsPage, Grids } from "../../common/pages/grids.page";

describe('Spec03 - Content search grid tests', () => {
  const estimateName = generateUniqueName('ContentSearchGridTests');
  const systemsPage = new SystemsPage();
  const estimateSetupPage = new EstimateSetupPage();
  const drawingsPage = new DrawingsPage();
  const ticksheetPage = new TicksheetPage();
  const takeoffPage = new TakeoffPage();
  const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();
  const gridsPage = new GridsPage();
  const drawingName = 'E1.1 - Trimble WCO';

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.uploadSingleFile(drawingName);
    await estimateSetupPage.clickSystemsLink();
    await addSystems(['Chilled Water (Return)']);
    await systemsPage.clickBeginTakeoffButton();
    await setDrawingScale([drawingName]);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that search input box is displayed - takeoff page', async () => {
    await takeoffPage.openSearchAndCreateItemPopUp();
    expect(await searchAndCreateNewItemPopUpPage.isSearchInputBoxDisplayed()).toBeTruthy();
  })

  it('Test02 ensure that search button is displayed - takeoff page', async () => {
    expect(await searchAndCreateNewItemPopUpPage.isSearchButtonDisplayed()).toBeTruthy();
  })

  it('Test03 ensure that correct columns are displayed - takeoff page', async () => {
    expect(await gridsPage.getAllColumnNames(Grids.ContentSearchGrid)).toEqual([
        'Description',
        'Catalogue Number',
        'Size',
        'Finish',
        'Price',
        'Per'
    ]);
  })

  it('Test04 ensure that search input box is displayed - ticksheet page', async () => {
    await navigateToTicksheetPage();
    await ticksheetPage.openSearchAndCreateItemPopUp();
    expect(await searchAndCreateNewItemPopUpPage.isSearchInputBoxDisplayed()).toBeTruthy();
  })

  it('Test05 ensure that search button is displayed - ticksheet page', async () => {
    expect(await searchAndCreateNewItemPopUpPage.isSearchButtonDisplayed()).toBeTruthy();
  })

  it('Test06 ensure that correct columns are displayed - ticksheet page', async () => {
    expect(await gridsPage.getAllColumnNames(Grids.ContentSearchGrid)).toEqual([
        'Description',
        'Catalogue Number',
        'Size',
        'Finish',
        'Price',
        'Per'
    ]);
  })
})





