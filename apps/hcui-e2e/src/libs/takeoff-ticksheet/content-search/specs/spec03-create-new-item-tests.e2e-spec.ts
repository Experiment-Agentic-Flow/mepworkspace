import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../../estimate-setup/pages/estimate-setup.page";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { addSystems } from "../../../systems/utils/add-system-helper.util";
import { navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { contentSearchTestData } from "../test-data/content-search-test-data";
import { createNewCustomItem } from "../utils/create-new-item-helper.util";

describe('Spec03 - Create new item tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('CreateNewItemTests');
    const estimateSetupPage = new EstimateSetupPage();
    const ticksheetPage = new TicksheetPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await estimateSetupPage.clickSystemsLink();
                await addSystems([contentSearchTestData.CreateNewItemData1.system]);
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
            it('Test01 ensure that new item can be added', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(contentSearchTestData.CreateNewItemData1.takeoffListItem);
                await ticksheetPage.openSearchAndCreateItemPopUp();
                await createNewCustomItem(contentSearchTestData.CreateNewItemData1);
                await ticksheetPage.enterQuantity(contentSearchTestData.CreateNewItemData1.quantity);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual(['  '+contentSearchTestData.CreateNewItemData1.takeoffList,
                    contentSearchTestData.CreateNewItemData1.catalogNumber,
                    contentSearchTestData.CreateNewItemData1.itemName,
                    contentSearchTestData.CreateNewItemData1.size,
                    contentSearchTestData.CreateNewItemData1.validateQuantity,
                    contentSearchTestData.CreateNewItemData1.price,
                    contentSearchTestData.CreateNewItemData1.discountMultiplier,
                    contentSearchTestData.CreateNewItemData1.netPrice,
                    contentSearchTestData.CreateNewItemData1.pricePer,
                    contentSearchTestData.CreateNewItemData1.labourHrs,
                    contentSearchTestData.CreateNewItemData1.totalPrice,
                    contentSearchTestData.CreateNewItemData1.totalLabourHrs]);
            })

            it('Test02 ensure that created items are available for selection in items drop down list', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(contentSearchTestData.CreateNewItemData2.takeoffListItem);
                await ticksheetPage.openSearchAndCreateItemPopUp();
                await createNewCustomItem(contentSearchTestData.CreateNewItemData2);
                await ticksheetPage.clickNextSummaryButton();
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(contentSearchTestData.CreateNewItemData2.takeoffListItem);
                await ticksheetPage.clickItemSelectCell();
                expect(await ticksheetPage.getAllItemsInDropDownList()).toEqual(jasmine.arrayContaining(
                    [contentSearchTestData.CreateNewItemData1.itemName, contentSearchTestData.CreateNewItemData2.itemName]));
            })
            break;
    }
})





