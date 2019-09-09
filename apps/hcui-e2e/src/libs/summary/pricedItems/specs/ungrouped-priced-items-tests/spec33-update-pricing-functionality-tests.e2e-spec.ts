import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { PricingUpdatePage } from "../../pages/pricing-update.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { SecondaryNavigationPage } from "../../../../common/pages/secondary-navigation.page";
import { SystemsPage } from "../../../../systems/pages/systems.page";
import { browserWaitUntilElementIsClickable } from "../../../../common/utils/browser-wait-helper.util";

describe('Ungrouped Priced Items - Updating price tests', () => {
    const pricingUpdatePage = new PricingUpdatePage();
    const pricedItemsPage = new PricedItemsPage();
    const systemsPage = new SystemsPage();
    const estimateName = generateUniqueName('PricedItemsUpdatingPriceTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const dataArray = [
        {
            id: '0',
            fittingEntryId: '184671',
            systemName: 'Chilled Water (Return)',
            itemType: 'Pipe',
            materialName: 'Copper',
            itemName: "Type L Hard Copper Tube PE",
            sizeId: "1/4",
            manufacturerName: 'Cambridge-Lee',
            quantity: 56,            
            unitPrice: 11.54,
            discountMultiplier: 1.000,
            unitLabor: 0.045,           
            netPrice: 101.00,
        },
        {
            id: '1',
            fittingEntryId: '2711',
            systemName: 'Chilled Water (Return)',
            itemType: 'Tee',
            materialName: 'Carbon Steel',
            itemName: "611 Tee Straight CxCxC",
            sizeId: "1/8",
            manufacturerName: 'Nibco',    
            quantity: 34,        
            unitPrice: 1.10,
            discountMultiplier: 1.000,
            unitLabor: 0.428,
            netPrice: 18.10
        },
        {
            id: '2',
            fittingEntryId: "2729",
            systemName: 'Chilled Water (Return)',
            itemType: 'Flange',
            materialName: 'Cast Copper',
            itemName: "741 Companion Flange",
            sizeId: "3/4",
            manufacturerName: 'Nibco',
            quantity: 189,
            unitPrice: 263.90,
            discountMultiplier: 1.000,
            unitLabor: 0.510,      
            netPrice: 263.90
        },
    ]

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await seeder.login();

        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            dataArray);

        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '122.00');
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '99.99');
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '24.000');
        done();
    })

    afterAll(async (done) => {
       await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that pricing update is displayed', async () => {
        expect(pricingUpdatePage.isLinkOrElementDisplayed(pricingUpdatePage.pricingUpdateHeader)).toBeTruthy();
    })

    it('Test02 - ensure that prices are updated correctly when "Update Prices" button is clicked', async () => {
        await pricingUpdatePage.showDetailsHeaderLink.click();
        await pricingUpdatePage.updatePricesButton.click();

        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 0)).toEqual(['1.54']);
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 1)).toEqual(['18.10']);
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 2)).toEqual(['222.00']);
    })

    it('Test03 - ensure that discount multiplier, edited net price are returned to default value when "Update Prices" button is clicked', async () => {
        const newUnitPrice = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 0);
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 0)).toEqual(newUnitPrice);
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 0)).toEqual(['1.000']);
    })

    it('Test04 - ensure that edited discount multiplier, net price are returned to default value when "Update Prices" button is clicked', async () => {
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 1)).toEqual(['1.000']);
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 1)).toEqual(['18.10']);
    })

    it('Test05 - ensure that edited labor value is retained when "Update Prices" button is clicked', async () => {
        await expect(pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 2)).toEqual(['24.000']);
    })

    it('Test06 - ensure that manual updates that had bold text are returned to regular text', async () => {
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.NetPrice)).toBeFalsy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(1, PricedItemsGridColumns.DiscountMultiplier)).toBeFalsy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(2, PricedItemsGridColumns.Labor)).toBeTruthy();
    })

    it('Test07 - ensure that pricing update information box text is updated correctly after "Update Prices" button is clicked', async () => {
        await expect(pricingUpdatePage.priceUpdateSuccessMessage).toBeTruthy();
    })

    it('Test08 - ensure that each row with an updated price have a slightly thicker green left border for the Price cell', async () => {
        await expect(pricedItemsPage.isGridCellHighlighted(0)).toBeTruthy();
        await expect(pricedItemsPage.isGridCellHighlighted(1)).toBeTruthy();
        await expect(pricedItemsPage.isGridCellHighlighted(2)).toBeTruthy();
    })

    it('Test09 - ensure that when user clicks on to another page (Closeout, Takeoff, etc.) and return to Summary page, the indicator is no longer there', async () => {
        await secondaryNavigationPage.clickSystemsLink();
        await browserWaitUntilElementIsClickable(systemsPage.takeoffButton, 120000);
        await secondaryNavigationPage.clickSummaryLink();
        await browserWaitUntilElementIsClickable(pricedItemsPage.closeoutLink, 120000);
        await expect(pricedItemsPage.isGridCellHighlighted(0)).toBeFalsy();
        await expect(pricedItemsPage.isGridCellHighlighted(1)).toBeFalsy();
        await expect(pricedItemsPage.isGridCellHighlighted(2)).toBeFalsy();
    })
})