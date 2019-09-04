import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { WarningsPage } from "../../pages/missing-net-price-and-labor-warning.page";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - missing labor warning tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const warningsPage = new WarningsPage();
    const estimateName = generateUniqueName('PricedItemsMissingLaborWarningTests');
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
            unitLabor: 0.000,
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
            discountMultiplier: null,
            quantity: 231,
            unitPrice: 0.00,
            netPrice: 0.00,
            unitLabor: 0.13,  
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
            discountMultiplier: 1.000,
            unitPrice: 13.00,
            netPrice: 13.00,
            unitLabor: 0,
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

    it('Test01 - ensure that warning message is displayed for missing labor items', async () => {
        await warningsPage.showDetailsLink.click();
        const laborWarningDisplayed = await warningsPage.isLaborWarningDisplayed();
        await expect(laborWarningDisplayed).toBeTruthy();
    })

    it('Test02 - ensure that grid cells with missing labor are highlighted', async () => {    
        await expect(warningsPage.isGridCellHighlighted(0, PricedItemsGridColumns.Labor)).toBeTruthy(); 
        await expect(warningsPage.isGridCellHighlighted(1, PricedItemsGridColumns.Labor)).toBeFalsy();
        await expect(warningsPage.isGridCellHighlighted(2, PricedItemsGridColumns.Labor)).toBeFalsy(); 
        await expect(warningsPage.isGridCellHighlighted(3, PricedItemsGridColumns.Labor)).toBeTruthy();
    })

    it('Test03 - ensure that warning message is correct for missing labor items', async () => {
        await expect(warningsPage.laborPluralWarning.getText()).toEqual('2 of your Priced Items are missing labor.');
    })

    it('Test04 - ensure that warning message is updated when labor is entered for one of the items with missing labor', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '24.000');
        await expect(warningsPage.laborSingularWarning.getText()).toEqual('1 of your Priced Items is missing labor.');
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '0.000');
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

    it('Test09 - ensure that labor can be entered while list is filtered and list is updated as expected', async () => {
        await warningsPage.showTheseItemsLink.click();
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '0.250');
        await expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(2);
    })

    it('Test10 - ensure that show items link is correct after missing labor is entered for one of the items', async () => {
        await expect(warningsPage.showItemsLink.getText()).toEqual('Back to all items');
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '0.250');
    })

    it('Test11 - ensure that labor warning message is not displayed when labor is entered for all the items with missing labor', async () => {
        await warningsPage.enterLaborForAllRowsWithMissingLabor();
        await expect(warningsPage.isLaborWarningDisplayed()).toBeFalsy();
    })
})