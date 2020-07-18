import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../../estimate-setup/pages/estimate-setup.page";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { SearchAndCreateNewItemPopUpPage, UKGridColumns } from "../pages/searchAndCreateNewItemPopUp.page";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { addSystems } from "../../../systems/utils/add-system-helper.util";
import { navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { searchText } from "../utils/content-search.util";

describe('Spec01 - Search results tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('SearchResultsTests');
    const estimateSetupPage = new EstimateSetupPage();
    const ticksheetPage = new TicksheetPage();
    const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await estimateSetupPage.clickSystemsLink();
                await addSystems(['Hot water - Uk']);
                await navigateToTicksheetPage();
                break;
        }
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    switch (browser.params.login.region) {
        case 'UK':
            it('Test01 ensure that correct search data is displayed - Catalogue Number', async () => {
                await ticksheetPage.openSearchAndCreateItemPopUp();
                await searchText('B6264/10', true);
                expect((await searchAndCreateNewItemPopUpPage.grid.getRequiredColumnValueForAllRows(UKGridColumns.CatalogueNumber)).every(columnValue => columnValue.includes('B6264/10s'))).toBeTruthy();
                await searchAndCreateNewItemPopUpPage.clearSearch();
            })

            it('Test02 ensure that correct search data is displayed - Description', async () => {
                await searchText('Pipe', true);
                expect((await searchAndCreateNewItemPopUpPage.grid.getRequiredColumnValueForAllRows(UKGridColumns.Description)).every(columnValue => columnValue.includes('Pipe'))).toBeTruthy();
                await searchAndCreateNewItemPopUpPage.clearSearch();
            })

            it('Test03 ensure that correct search data is displayed - Size', async () => {
                await searchText('100-M25');
                expect((await searchAndCreateNewItemPopUpPage.grid.getRequiredColumnValueForAllRows(UKGridColumns.Size)).every(columnValue => columnValue.includes('100-M25'))).toBeTruthy();
                await searchAndCreateNewItemPopUpPage.clearSearch();
            })


            it('Test04 ensure that correct search data is displayed - Ticksheet page - Finish', async () => {
                await searchText('Plated');
                expect((await searchAndCreateNewItemPopUpPage.grid.getRequiredColumnValueForAllRows(UKGridColumns.Finish)).every(columnValue => columnValue.includes('Plated'))).toBeTruthy();
                await searchAndCreateNewItemPopUpPage.clearSearch();
            })
            break;
    }
})





