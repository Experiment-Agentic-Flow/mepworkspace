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
            it('Test01 ensure that selected search item can be added to takeoff', async () => {
                await ticksheetPage.selectTakeoffListItem('Hot water picklist - UK-Hot water - Uk');
                await ticksheetPage.openSearchAndCreateItemPopUp();
                await searchText('B6264/10', true);
                await searchAndCreateNewItemPopUpPage.grid.selectRow(0);
                await searchAndCreateNewItemPopUpPage.clickTakeoffItemButton();
                await ticksheetPage.clickItemSelectCell();
            })
            break;
    }
})





