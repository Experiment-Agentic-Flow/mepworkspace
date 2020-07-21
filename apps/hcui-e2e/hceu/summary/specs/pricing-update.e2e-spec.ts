import { login } from "../../../src/libs/authenticate/utils/login-helper.util";
import { deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SeedDataUtils } from "../../../src/libs/summary/pricedItems/utils/seed-data.util";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { PricingUpdatePage } from "../../../src/libs/summary/priceditems/pages/pricing-update.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../src/libs/summary/priceditems/pages/priced-items.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { SystemsPage } from "../../../src/libs/systems/pages/systems.page";
import { browserWaitUntilElementIsClickable } from "../../../src/libs/common/utils/browser-wait-helper.util";
import { EstimatesPage } from "../../../src/libs/estimates/pages/estimates.page";
import { pricingUpdateData } from "../../../test-data/pricing-update/pricing-update-data";

describe('Verify UK Price Update', () => {
    const pricingUpdatePage = new PricingUpdatePage();
    const pricedItemsPage = new PricedItemsPage();
    const systemsPage = new SystemsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('PricedItemsUpdatingPriceTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const dataArray = [
        {
            fittingEntryId: '401468319',
            systemName: 'Circuit Protection',
            itemType: 'Custom',
            materialName: '',
            itemName: "Ansell ACONLED/FBEND Flexi Bend 200mm",
            sizeId: "200mm",
            manufacturerName: 'Metsec Cable Management',
            quantity: 34,
            unitPrice: 1.10,
            discountMultiplier: 1.000,
            unitLabor: 0.428,
            netPrice: 1.10,
            catalog: 'luckins'
        },
        {
            fittingEntryId: '394648301',
            systemName: 'Circuit Protection',
            itemType: 'Custom',
            materialName: '',
            itemName: "Cablecraft ERK-S-1-B/Y Marker Kit B/Y",
            sizeId: "No Size",
            manufacturerName: 'Cablecraft Limited',
            quantity: 56,
            unitPrice: 11.54,
            discountMultiplier: 1.000,
            unitLabor: 0.045,
            netPrice: 11.54,
            catalog: 'luckins'
        },
        {
            fittingEntryId: "386354315",
            systemName: 'Circuit Protection',
            itemType: 'Custom',
            materialName: '',
            itemName: "ABB 1SFA619210R1026 C3SS1-10B-20 Switch",
            sizeId: "No Size",
            manufacturerName: 'ABB Limited',
            quantity: 189,
            unitPrice: 263.90,
            discountMultiplier: 1.000,
            unitLabor: 0.510,
            netPrice: 263.90,
            catalog: 'luckins'
        },
    ]

    beforeAll(async (done) => {
        await login();
        await seeder.createEUEstimateWithNoDrawingUploadTakeoff(estimateName, dataArray, pricingUpdateData.UK.searchProvider);
        await browser.refresh();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.navigateToSummaryPage();
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, pricingUpdateData.UK.randomNetPrice);
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, pricingUpdateData.UK.randomDiscountMultiplier);
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, pricingUpdateData.UK.randomLabour);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that pricing update is displayed', async () => {
        expect(await pricingUpdatePage.isLinkOrElementDisplayed(pricingUpdatePage.pricingUpdateHeader)).toBeTruthy();
    })

    it('Test02 ensure that prices are updated correctly when "Update Prices" button is clicked', async () => {
        await pricingUpdatePage.clickShowDetailsLink();
        await pricingUpdatePage.clickUpdatePricesButton();
        await browser.sleep(7000);
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 0)).toEqual([pricingUpdateData.UK.markerKitPrice]);
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 1)).toEqual([pricingUpdateData.UK.switchPrice]);
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 2)).toEqual([pricingUpdateData.UK.bendPrice]);
    })

    it('Test03 ensure that discount multiplier, edited net price are returned to default value when "Update Prices" button is clicked', async () => {
        const newUnitPrice = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 0);
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 0)).toEqual(newUnitPrice);
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 0)).toEqual([pricingUpdateData.UK.defaultDiscountMultiplier]);
    })

    it('Test04 ensure that edited discount multiplier, net price are returned to default value when "Update Prices" button is clicked', async () => {
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 1)).toEqual([pricingUpdateData.UK.defaultDiscountMultiplier]);
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Price, 1)).toEqual([pricingUpdateData.UK.switchPrice]);
    })

    it('Test05 ensure that edited labor value is retained when "Update Prices" button is clicked', async () => {
        expect(await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 2)).toEqual([pricingUpdateData.UK.randomLabour]);    
    })

    it('Test06 ensure that manual updates that had bold text are returned to regular text', async () => {
        expect(await pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.NetPrice)).toBeFalsy();
        expect(await pricedItemsPage.isCorrectTextColorDisplayedForCellValue(1, PricedItemsGridColumns.DiscountMultiplier)).toBeFalsy();
        expect(await pricedItemsPage.isCorrectTextColorDisplayedForCellValue(2, PricedItemsGridColumns.Labor)).toBeTruthy();
    })

    it('Test07 ensure that pricing update information box text is updated correctly after "Update Prices" button is clicked', async () => {
        expect(await pricingUpdatePage.priceUpdateSuccessMessage).toBeTruthy();
    })

    it('Test08 ensure that each row with an updated price have a slightly thicker green left border for the Price cell', async () => {
        expect(await pricedItemsPage.isGridCellHighlighted(0)).toBeTruthy();
        expect(await pricedItemsPage.isGridCellHighlighted(1)).toBeTruthy();
        expect(await pricedItemsPage.isGridCellHighlighted(2)).toBeTruthy();
    })

    it('Test09 ensure that when user clicks on to another page (Closeout, Takeoff, etc.) and return to Summary page, the indicator is no longer there', async () => {
        await secondaryNavigationPage.clickTakeoffLink();
        await browserWaitUntilElementIsClickable(takeoffPage.navigateSummaryButton, 120000);
        await takeoffPage.navigateToSummaryPage();
        await browserWaitUntilElementIsClickable(pricedItemsPage.closeoutLink, 120000);
        expect(await pricedItemsPage.isGridCellHighlighted(0)).toBeFalsy();
        expect(await pricedItemsPage.isGridCellHighlighted(1)).toBeFalsy();
        expect(await pricedItemsPage.isGridCellHighlighted(2)).toBeFalsy();
    })
})