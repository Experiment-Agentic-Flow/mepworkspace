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

describe('Spec04 - Search results tests', () => {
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
        await addSystems(['Hot water - Uk']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that correct search data is displayed - Takeoff page - Catalogue Number', async () => {
        await takeoffPage.openSearchAndCreateItemPopUp();
        await searchText('B6264/10');
        expect((await gridsPage.getRequiredColumnValueForAllRows(Grids.ContentSearchGrid, GridColumns.ContentSearchGridColumns.Description)).every(columnValue => columnValue.includes('B6264/10'))).toBeTruthy();
        await searchAndCreateNewItemPopUpPage.clearSearch();
    })

    it('Test02 ensure that correct search data is displayed - Takeoff page - Description', async () => {
        await searchText('Pipe');
        expect((await gridsPage.getRequiredColumnValueForAllRows(Grids.ContentSearchGrid, GridColumns.ContentSearchGridColumns.Description)).every(columnValue => columnValue.includes('Pipe'))).toBeTruthy();
        await searchAndCreateNewItemPopUpPage.clearSearch();
    })

    it('Test03 ensure that correct search data is displayed - Takeoff page - Size', async () => {
        await searchText('100-M25', true);
        expect((await gridsPage.getRequiredColumnValueForAllRows(Grids.ContentSearchGrid, GridColumns.ContentSearchGridColumns.Size)).every(columnValue => columnValue.includes('100-M25'))).toBeTruthy();
        await searchAndCreateNewItemPopUpPage.clearSearch();
    })


    it('Test04 ensure that correct search data is displayed - Takeoff page - Finish', async () => {
        await searchText('Plated', true);
        expect((await gridsPage.getRequiredColumnValueForAllRows(Grids.ContentSearchGrid, GridColumns.ContentSearchGridColumns.Finish)).every(columnValue => columnValue.includes('Plated'))).toBeTruthy();
        await searchAndCreateNewItemPopUpPage.clearSearch();
    })

    it('Test05 ensure that correct search data is displayed - Ticksheet page - Catalogue Number', async () => {
        await navigateToTicksheetPage();
        await ticksheetPage.openSearchAndCreateItemPopUp();
        await searchText('B6264/10', true);
        expect((await gridsPage.getRequiredColumnValueForAllRows(Grids.ContentSearchGrid, GridColumns.ContentSearchGridColumns.Description)).every(columnValue => columnValue.includes('B6264/10s'))).toBeTruthy();
        await searchAndCreateNewItemPopUpPage.clearSearch();
    })

    it('Test06 ensure that correct search data is displayed - Ticksheet page - Description', async () => {
        await searchText('Pipe', true);
        expect((await gridsPage.getRequiredColumnValueForAllRows(Grids.ContentSearchGrid, GridColumns.ContentSearchGridColumns.Description)).every(columnValue => columnValue.includes('Pipe'))).toBeTruthy();
        await searchAndCreateNewItemPopUpPage.clearSearch();
    })

    it('Test07 ensure that correct search data is displayed - Ticksheet page - Size', async () => {
        await searchText('100-M25');
        expect((await gridsPage.getRequiredColumnValueForAllRows(Grids.ContentSearchGrid, GridColumns.ContentSearchGridColumns.Size)).every(columnValue => columnValue.includes('100-M25'))).toBeTruthy();
        await searchAndCreateNewItemPopUpPage.clearSearch();
    })


    it('Test08 ensure that correct search data is displayed - Ticksheet page - Finish', async () => {
        await searchText('Plated');
        expect((await gridsPage.getRequiredColumnValueForAllRows(Grids.ContentSearchGrid, GridColumns.ContentSearchGridColumns.Finish)).every(columnValue => columnValue.includes('Plated'))).toBeTruthy();
        await searchAndCreateNewItemPopUpPage.clearSearch();
    })
})





