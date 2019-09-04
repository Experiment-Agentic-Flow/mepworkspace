import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Discount Multiplier Column Tests', () => {
    const estimateName = generateUniqueName('PricedItemsDiscountMultiplierColumnTests');
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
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
            netPrice: 0.00
        },
        {
            id: '1',
            fittingEntryId: "17",
            systemName: 'Potable Water, Cold',
            materialName: 'Copper',
            manufacturerName: 'Viega',
            itemType: 'Elbow',
            itemName: 'CU 2916 90 Elbow PR',
            sizeId: '1/2',
            quantity: 78,
            unitPrice: 4.02,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 4.02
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

    it('Test01 - ensure that new value can be entered for "Discount Multiplier"', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '9.000');
        const displayedDiscountMultiplier = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.DiscountMultiplier);
        expect(displayedDiscountMultiplier).toEqual('9.000');
    })

    it('Test02 - ensure that an error message is displayed when "Discount Multiplier" is set to -1', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '-1.000');
        await pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test03 - ensure that correct error message is displayed when "Discount Multiplier" is set to -1', async () => {
        const errorMessageText = await pricedItemsPage.getErrorMessageText();
        expect(errorMessageText).toEqual('Discount multiplier must be a number greater than or equal to 0');
    })

    it('Test04 - ensure that "Discount Multiplier" edit can be cancelled when set to -1', async () => {
        pricedItemsPage.clickCancelChangesIcon();
        const displayedDiscountMultiplier = await pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier);
        expect(displayedDiscountMultiplier).toEqual('1.000');
    })

    it('Test05 - ensure that "Discount Multiplier" is blank when list price is 0', async () => {
        const displayedDiscountMultiplier = await pricedItemsPage.getRequiredCellValue(2, PricedItemsGridColumns.DiscountMultiplier);
        expect(displayedDiscountMultiplier).toEqual('');
    })

    it('Test06 - ensure that "Discount Multiplier" grid cell is not editable when list price is 0', async () => {
        pricedItemsPage.isGridCellEditable(2, PricedItemsGridColumns.DiscountMultiplier).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(false);
        })
    })

    it('Test07 - ensure that discount multiplier grid cell is highlighted when discount multiplier is changed', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '9.99');
        expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(1, PricedItemsGridColumns.DiscountMultiplier)).toBeTruthy();
    })
});