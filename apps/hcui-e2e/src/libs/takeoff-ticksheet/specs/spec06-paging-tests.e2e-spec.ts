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

describe('Spec06 - Paging tests', () => {
    const estimateName = generateUniqueName('PagingTests');
    const systemsPage = new SystemsPage();
    const estimateSetupPage = new EstimateSetupPage();
    const drawingsPage = new DrawingsPage();
    const gridsPage = new GridsPage();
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

    it('Test01 ensure that pager is not displayed when single page data is returned - takeoff page', async () => {
        await takeoffPage.openSearchAndCreateItemPopUp();
        await searchText('B6264/10');
        expect(await searchAndCreateNewItemPopUpPage.isPagerDisplayed()).toBeFalsy();
    })

    it('Test02 ensure that pager is displayed when multi page data is returned - takeoff page', async () => {
        await searchAndCreateNewItemPopUpPage.clearSearch();
        await searchText('Pipe');
        expect(await searchAndCreateNewItemPopUpPage.isPagerDisplayed()).toBeTruthy();
    })

    it('Test03 ensure that 7 records are displayed per page - takeoff page', async () => {
        expect(await gridsPage.getNumberOfAllDataRows(Grids.ContentSearchGrid)).toEqual(7);
        await searchAndCreateNewItemPopUpPage.cancelSearch();
    })
    
    it('Test04 ensure that pager is not displayed when single page data is returned - ticksheet page', async () => {
        await navigateToTicksheetPage();
        await ticksheetPage.openSearchAndCreateItemPopUp();
        await searchText('B6264/10');
        expect(await searchAndCreateNewItemPopUpPage.isPagerDisplayed()).toBeFalsy();
    })

    it('Test05 ensure that pager is displayed when multi page data is returned - ticksheet page', async () => {
        await searchAndCreateNewItemPopUpPage.clearSearch();
        await searchText('Pipe');
        expect(await searchAndCreateNewItemPopUpPage.isPagerDisplayed()).toBeTruthy();
    })

    it('Test06 ensure that 7 records are displayed per page - ticksheet page', async () => {
        expect(await gridsPage.getNumberOfAllDataRows(Grids.ContentSearchGrid)).toEqual(7);
    })
})





