import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Net Price Column Tests', () => {
    const estimateName = generateUniqueName('PricedItemsNetPriceColumnTests');
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "22",
            systemName: 'Chilled Water (Return)',
            materialName: 'Wrot Copper',
            manufacturerName: 'Nibco',
            itemType: 'Elbow',
            itemName: 'PC607 90 Elbow PxP',
            sizeId: '1',
            quantity: 0,
            unitPrice: 0.00,
            unitLabor: 0.000,
            discountMultiplier: null,
            netPrice: 0.00,
        },
        {
            id: '1',
            fittingEntryId: "17",
            systemName: 'Potable Water, Cold',
            materialName: 'Copper',
            manufacturerName: 'Nibco',
            itemType: 'Elbow',
            itemName: 'CU 2916 90 Elbow PR',
            sizeId: '1/2',
            quantity: 78,
            unitPrice: 4.02,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 4.02,
        },
        {
            id: '2',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 0,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '3',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 0,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            dataArray);

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

   it('Test01 - ensure that error message text is correct when  a value greater than 99,999.0 is entered in "Net Price ($)" grid cell', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '100000');
        const errorMessageText = await pricedItemsPage.getErrorMessageText();
        expect(errorMessageText).toEqual('Net price must be between 0.00 and 99999.00');
    })

    it('Test02 - ensure that "Net Price ($)" grid cell edit can be cancelled on error', async () => {
        await pricedItemsPage.clickCancelChangesIcon();
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.NetPrice);
        expect(displayedNetPrice).toEqual(formatNumber(dataArray[2].netPrice, '' + localisation, '1.2-2'));
    })

    it('Test03 - ensure that new value can be entered for "Net Price ($)" when quantity is 0', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '100.00');
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.NetPrice);
        expect(displayedNetPrice).toEqual('100.00');
    })

    it('Test04 - ensure that new value can be entered for "Net Price ($)" when default net price is 0', async () => {
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.NetPrice, '100.00');
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(2, PricedItemsGridColumns.NetPrice);
        expect(displayedNetPrice).toEqual('100.00');
    })

    it('Test05 - ensure that new value can be entered for "Net Price ($)" when unit price is 0', async () => {
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.NetPrice, '5,432.00');
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(2, PricedItemsGridColumns.NetPrice);
        expect(displayedNetPrice).toEqual('5,432.00');
    })      

    it('Test06 - ensure that "Net Price ($)" grid cell throws an error when negative value is entered', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '-1.00');
        const invalidValueErrorMessage = await pricedItemsPage.isInvalidValueErrorMessageDisplayed();
        expect(invalidValueErrorMessage).toBe(true);
    })

    it('Test07 - ensure that error message text is correct when  -1 is entered in "Net Price ($)" grid cell', async () => {
        const errorMessageText = await pricedItemsPage.getErrorMessageText();
        expect(errorMessageText).toEqual('Net price must be between 0.00 and 99999.00');
        await pricedItemsPage.clickCancelChangesIcon();
    })

    it('Test08 - ensure that "Net Price ($)" grid cell edit can be cancelled on error - negative value', async () => {
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice);
        expect(displayedNetPrice).toEqual(formatNumber(dataArray[1].netPrice,''+localisation,'1.2-2'));
    })

    it('Test09 - ensure that net price grid cell is highlighted when edited', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '9.99');
        expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(1, PricedItemsGridColumns.NetPrice)).toBeTruthy();
    })

    it('Test10 - ensure that "Net Price ($)" grid cell does not throw an error when blanked out', async () => {
        pricedItemsPage.clearGridUsingBackspace(1, PricedItemsGridColumns.NetPrice);
        expect(pricedItemsPage.isInvalidValueErrorMessageDisplayed()).toBe(false);
        await pricedItemsPage.clickOutsideOfGridCell();
    })
});