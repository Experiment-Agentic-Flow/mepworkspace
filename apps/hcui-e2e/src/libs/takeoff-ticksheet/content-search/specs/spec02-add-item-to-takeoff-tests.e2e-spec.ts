import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../../estimate-setup/pages/estimate-setup.page";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { addSystems, addSystem } from "../../../systems/utils/add-system-helper.util";
import { navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { searchAndAddTakeoffItem } from "../utils/content-search.util";
import { countBasedItemData } from "../../../../../test-data/luckins-item-data/count-based-item-data";
import { PricedItemsPage } from "../../../summary/pricedItems/pages/priced-items.page";
import { contentSearchTestData } from "../test-data/content-search-test-data";

describe('Spec02 - Add searched items to takeoff tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('AddSearchedItemsToTakeoffTests');
    const estimateSetupPage = new EstimateSetupPage();
    const ticksheetPage = new TicksheetPage();
    const pricedItemsPage = new PricedItemsPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await estimateSetupPage.clickSystemsLink();
                await addSystems([contentSearchTestData.ContentSearchData1.system]);
                await navigateToTicksheetPage();
                break;
            case 'Swiss':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await estimateSetupPage.clickSystemsLink();
                await addSystem('Swiss Example System');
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
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(contentSearchTestData.ContentSearchData1.takeoffListItem);
                await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData1.searchKey, 0);
                await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData1.quantity);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual(['  ' + contentSearchTestData.ContentSearchData1.takeoffList,
                contentSearchTestData.ContentSearchData1.searchKey,
                contentSearchTestData.ContentSearchData1.itemName,
                contentSearchTestData.ContentSearchData1.size,
                contentSearchTestData.ContentSearchData1.validateQuantity,
                contentSearchTestData.ContentSearchData1.price,
                contentSearchTestData.ContentSearchData1.discountMultiplier,
                contentSearchTestData.ContentSearchData1.netPrice,
                contentSearchTestData.ContentSearchData1.pricePer,
                contentSearchTestData.ContentSearchData1.labourHrs,
                contentSearchTestData.ContentSearchData1.totalPrice,
                contentSearchTestData.ContentSearchData1.totalLabourHrs]);
            })

            it('Test02 ensure that selected and items which are added to takeoff are available for selection in items drop down list', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(contentSearchTestData.ContentSearchData1.takeoffListItem);
                await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData2.searchKey, 0);
                await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData3.searchKey, 0);
                await ticksheetPage.clickNextSummaryButton();
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(contentSearchTestData.ContentSearchData1.takeoffListItem);
                await ticksheetPage.clickItemSelectCell();
                expect(await ticksheetPage.getAllItemsInDropDownList()).toEqual(jasmine.arrayContaining(
                    [contentSearchTestData.ContentSearchData1.itemName, contentSearchTestData.ContentSearchData2.itemName]));
            })
            break;
        case 'Swiss':
            it('Test01 ensure that selected search item can be added to takeoff', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem('Swiss Example Item List-Swiss Example System');
                await searchAndAddTakeoffItem('prod', 0);
                await ticksheetPage.enterQuantity(100);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual(['  ' + contentSearchTestData.ContentSearchData1.takeoffList,
                contentSearchTestData.ContentSearchData1.searchKey,
                contentSearchTestData.ContentSearchData1.itemName,
                contentSearchTestData.ContentSearchData1.size,
                contentSearchTestData.ContentSearchData1.validateQuantity,
                contentSearchTestData.ContentSearchData1.price,
                contentSearchTestData.ContentSearchData1.discountMultiplier,
                contentSearchTestData.ContentSearchData1.netPrice,
                contentSearchTestData.ContentSearchData1.pricePer,
                contentSearchTestData.ContentSearchData1.labourHrs,
                contentSearchTestData.ContentSearchData1.totalPrice,
                contentSearchTestData.ContentSearchData1.totalLabourHrs]);
            })

            it('Test02 ensure that selected and items which are added to takeoff are available for selection in items drop down list', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(' Swiss Example Item List ');
                await searchAndAddTakeoffItem('414.060.181', 0);
                await searchAndAddTakeoffItem('39995', 0);
                await ticksheetPage.clickNextSummaryButton();
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(' Swiss Example Item List ');
                await ticksheetPage.clickItemSelectCell();
                expect(await ticksheetPage.getAllItemsInDropDownList()).toEqual(jasmine.arrayContaining(
                    ['','']));
            })
            break;
    }
})




