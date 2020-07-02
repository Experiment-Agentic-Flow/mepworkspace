import { generateUniqueName } from "../../common/utils/name-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { addSystems } from "../../systems/utils/add-system-helper.util";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { setDrawingScale } from "../../takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { SearchAndCreateNewItemPopUpPage } from "../pages/searchAndCreateNewItemPopUp.page";
import { GridsPage, Grids, GridColumns } from "../../common/pages/grids.page";
import { searchText } from "../utils/content-search.util";


describe('Spec05 - Verify Busy indicator', () => {
    const estimateName = generateUniqueName('SearchResultsTests');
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
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await drawingsPage.uploadSingleFile(drawingName);
        await estimateSetupPage.clickSystemsLink();
        await addSystems(['Sanitary Vent']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        done();
    })

   it('Test01 Verify Presence of Busy Indicator, while search is performing in Search Window - Takeoff Page', async () => {
    await takeoffPage.openSearchAndCreateItemPopUp();
    await searchText('B6264/10');
    expect(await searchAndCreateNewItemPopUpPage.isBusyIndicatorDisplayed()).toBe(true);
    await searchAndCreateNewItemPopUpPage.cancelSearch();
   });

   it('Test02 Verify Presence of Busy Indicator, while search is performing in Search Window - Ticksheet Page', async () => {
    await navigateToTicksheetPage();
    await ticksheetPage.openSearchAndCreateItemPopUp();
    await searchText('B6264/10');
    expect(await searchAndCreateNewItemPopUpPage.isBusyIndicatorDisplayed()).toBe(true);
    await searchAndCreateNewItemPopUpPage.cancelSearch();
   });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });
  
});