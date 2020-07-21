import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../../estimate-setup/pages/estimate-setup.page";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { addSystems } from "../../../systems/utils/add-system-helper.util";
import { navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { searchAndAddTakeoffItem } from "../utils/content-search.util";
import { countBasedItemData } from "../../../../../test-data/luckins-item-data/count-based-item-data";
import { PricedItemsPage } from "../../../summary/pricedItems/pages/priced-items.page";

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
                await addSystems([countBasedItemData.countBasedSearch1.system]);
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
                await ticksheetPage.selectTakeoffListItem(countBasedItemData.countBasedSearch1.picklistitem);
                await searchAndAddTakeoffItem(countBasedItemData.countBasedSearch1.searchKey, 0);
                await ticksheetPage.enterQuantity(1);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual(['  '+countBasedItemData.countBasedSearch1.picklist,
                    countBasedItemData.countBasedSearch1.searchKey,
                    countBasedItemData.countBasedSearch1.itemName,
                    countBasedItemData.countBasedSearch1.size,
                    countBasedItemData.countBasedSearch1.quanValidate,
                    countBasedItemData.countBasedSearch1.priceValidate,
                    countBasedItemData.countBasedSearch1.discountMultiplier,
                    countBasedItemData.countBasedSearch1.netPrice,
                    countBasedItemData.countBasedSearch1.pricePer,
                    countBasedItemData.countBasedSearch1.labourHrs,
                    countBasedItemData.countBasedSearch1.totalPrice,
                    countBasedItemData.countBasedSearch1.totalLabourHrs]);
            })

            //US columns and UK columns are different. Ticksheet and takeoff needs refactoring
            // it('Test02 ensure that added item is displayed in summary', async () => {
            //     await ticksheetPage.clickNextSummaryButton();
            //     expect(await pricedItemsPage.getAllCellValuesForRow(0)).toEqual([countBasedItemData.countBasedSearch1.itemType,
            //         countBasedItemData.countBasedSearch1.catalogNumber,
            //         countBasedItemData.countBasedSearch1.itemName,
            //         countBasedItemData.countBasedSearch1.size,
            //         countBasedItemData.countBasedSearch1.manufacturerName,
            //         countBasedItemData.countBasedSearch1.vendor,
            //         countBasedItemData.countBasedSearch1.quantity,
            //         countBasedItemData.countBasedSearch1.priceValidate,
            //         countBasedItemData.countBasedSearch1.discountMultiplier,
            //         countBasedItemData.countBasedSearch1.netPrice,
            //         countBasedItemData.countBasedSearch1.pricePer,
            //         countBasedItemData.countBasedSearch1.labourHrs,
            //         countBasedItemData.countBasedSearch1.totalPrice,
            //         countBasedItemData.countBasedSearch1.totalLabourHrs
            // ]);
            //     await navigateToTicksheetPage();
            // })

            it('Test03 ensure that selected and items which are added to takeoff are available for selection in items drop down list', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(countBasedItemData.countBasedSearch1.picklistitem);
                await searchAndAddTakeoffItem(countBasedItemData.countBasedSearch2.searchKey, 0);
                await searchAndAddTakeoffItem(countBasedItemData.countBasedSearch3.searchKey, 0);
                await ticksheetPage.clickNextSummaryButton();
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.selectTakeoffListItem(countBasedItemData.countBasedSearch1.picklistitem);
                await ticksheetPage.clickItemSelectCell();
                expect(await ticksheetPage.getAllItemsInDropDownList()).toEqual(jasmine.arrayContaining(
                    ['G/Brook 25GIT Inspection Tee 25mm Glv','Metsec CTSR50/0100/0075HDG Str Reducer']));
            })
            break;
    }
})





