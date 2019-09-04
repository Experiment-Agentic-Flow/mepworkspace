import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { WarningsPage } from "../../pages/missing-net-price-and-labor-warning.page";
import { browser } from "protractor";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - missing net price warning tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const warningsPage = new WarningsPage();
    const estimateName = generateUniqueName('PricedItemsMissingNetPriceWarningTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "14",
            manufacturerName: 'Generic Pipes',
            systemName: 'Heating Hot Water (Return)',
            drawingName: 'E1.1 - Trimble WCO Page 1',
            materialName: 'Carbon Steel',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '1/4',
            quantity: 743,
            unitPrice: 0.00,
            unitLabor: 24.000,
            discountMultiplier: null,
            netPrice: 0.00,
        },
        {
            id: '1',
            fittingEntryId: "13",
            manufacturerName: 'Anvil',
            systemName: 'Heating Hot Water (Return)',
            drawingName: 'E1.1 - Trimble WCO Page 1',
            materialName: 'Black Malleable Iron',
            itemName: 'Fig_1101 Elbow',
            itemType: 'Elbow',
            sizeId: '1/4',
            quantity: 67,
            unitPrice: 8.37,
            unitLabor: 0.332,
            discountMultiplier: 1.000,
            netPrice: 8.37,
        },
        {
            id: '2',
            fittingEntryId: "15",
            manufacturerName: 'Viega',
            systemName: 'Chilled Water (Return)',
            drawingName: 'E1.1 - Trimble WCO Page 1',
            materialName: 'Bronze',
            itemType: 'Tee',
            itemName: 'Tee PxPxFPT M2917_2ZL',
            sizeId: '3/4x1/2',
            discountMultiplier: 1.000,
            quantity: 231,
            unitPrice: 120.00,
            netPrice: 120.00,
            unitLabor: 0.000,
        },
        {
            id: '3',
            fittingEntryId: "16",
            manufacturerName: 'Viega',
            systemName: 'Chilled Water (Return)',
            drawingName: 'E1.1 - Trimble WCO Page 1',
            materialName: 'Copper',
            itemType: 'Tee',
            itemName: 'Tee PxPxP Model 2918',
            sizeId: '20x15x15',
            quantity: 43,
            discountMultiplier: null,
            unitPrice: 0.00,
            netPrice: 0.00,
            unitLabor: 1.250,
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

    it('Test01 - ensure that warning message is displayed for missing net price items', async () => {
        await warningsPage.showDetailsLink.click();
        const netPricewarningDisplayed = await warningsPage.isNetPriceWarningDisplayed();
        expect(netPricewarningDisplayed).toBeTruthy();
    })

    it('Test02 - ensure that grid cells with missing net price are highlighted', async () => {
        await expect(warningsPage.isGridCellHighlighted(0, PricedItemsGridColumns.NetPrice)).toBeTruthy();
        await expect(warningsPage.isGridCellHighlighted(3, PricedItemsGridColumns.NetPrice)).toBeTruthy();
        await expect(warningsPage.isGridCellHighlighted(1, PricedItemsGridColumns.NetPrice)).toBeFalsy();
        await expect(warningsPage.isGridCellHighlighted(2, PricedItemsGridColumns.NetPrice)).toBeFalsy();
    })

    it('Test03 - ensure that warning message is correct for missing net price items', async () => {
        await expect(warningsPage.netPriceWarningPluralWarning.getText()).toEqual('2 of your Priced Items are missing material prices.');
    })

    it('Test04 - ensure that warning message is updated when net price is entered for one of the items with missing net price', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '9.00');
        await expect(warningsPage.netPriceSingularWarning.getText()).toEqual('1 of your Priced Items is missing a material price.');
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '0.00');
    })

    it('Test05 - ensure that show items link text is correct', async () => {
        await expect(warningsPage.showItemsLink.getText()).toEqual('View these items');
    })

    it('Test06 - ensure that number of rows displayed is correct when "Show these items" link is clicked', async () => {
        await warningsPage.showTheseItemsLink.click();
        await expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(3);
    })

    it('Test07 - ensure that show items link text is correct', async () => {
        await expect(warningsPage.showItemsLink.getText()).toEqual('Back to all items');
    })

    it('Test08 - ensure that number of rows displayed is correct when "Show all items" link is clicked', async () => {
        await warningsPage.showAllItemsLink.click();
        await expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(4);
    })

    it('Test09 - ensure that net price can be entered while list is filtered and list is updated as expected', async () => {
        await warningsPage.showTheseItemsLink.click();
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '9.00');
        await expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(2);
    })

    it('Test10 - ensure that show items link is correct after missing net price is entered for one of the items', async () => {
        await expect(warningsPage.showItemsLink.getText()).toEqual('Back to all items');
    })

    it('Test11 - ensure that net price warning message is not displayed when net price is entered for all the items with missing net price', async () => {
        await warningsPage.enterNetPriceForAllRowsWithMissingNetPrice();
        await expect(warningsPage.isNetPriceWarningDisplayed()).toBeFalsy();
    })
})