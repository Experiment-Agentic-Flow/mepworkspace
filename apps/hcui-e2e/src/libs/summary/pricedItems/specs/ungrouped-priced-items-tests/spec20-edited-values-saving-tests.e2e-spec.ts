import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { formatNumber } from "@angular/common";
import { SummaryPage } from "../../../pages/summary.page";
import { SecondaryNavigationPage } from "../../../../common/pages/secondary-navigation.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Priced Items - Edited values saving Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const summaryPage = new SummaryPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO';
    const estimateName = generateUniqueName('PricedItemsEditedValuesSavingTests');
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '1',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 193,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '2',
            fittingEntryId: "1",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        },
        {
            id: '3',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 56,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        },
        {
            id: '4',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '4',
            quantity: 45,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        },
        {
            id: '5',
            fittingEntryId: "20",
            systemName: 'Chilled Water (Return)',
            manufacturerName: 'Nibco',
            materialName: 'Wrot Copper',
            itemType: 'Adapter',
            itemName: '604 Adapter CxM',
            sizeId: '3/8x3/4',
            quantity: 63,
            unitPrice: 22.53,
            discountMultiplier: 1.000,
            netPrice: 22.53,
            unitLabor: 0.143,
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

    function reloadSummary() {
        summaryPage.clickDrawingsLink();
        secondaryNavigationPage.clickSummaryLink();
    }

    it('Test01 - ensure that edited value of net price and recalculated discount multiplier values have been saved after reloading the summary page', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '99.99');
        reloadSummary();

        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.NetPrice);
        const expectedDiscountMultiplier = formatNumber(99.99 / dataArray[0].unitPrice, '' + localisation, '1.3-3');
        const displayedDiscountMultiplier = await pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier);

        expect(displayedNetPrice).toEqual('99.99');
        expect(displayedDiscountMultiplier).toEqual(expectedDiscountMultiplier);
    });

    it('Test02 - ensure that edited value of discount multiplier and updated net price have been saved after reloading the summary page', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '9.999');
        reloadSummary();

        const displayedDiscountMultiplier = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.DiscountMultiplier);
        const expectedNetPrice = formatNumber(9.999 * dataArray[2].unitPrice, ''+localisation, '1.2-2');
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice);

        expect(displayedDiscountMultiplier).toEqual('9.999');
        expect(displayedNetPrice).toEqual(expectedNetPrice);
    })

    it('Test03 - ensure that edited value of labor is saved after reloading the summary page', async () => {
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '24.333');
        reloadSummary();

        const displayedLabor = await pricedItemsPage.getRequiredCellValue(2, PricedItemsGridColumns.Labor);
        expect(displayedLabor).toEqual('24.333');
    })

    it('Test04 - ensure that discount multiplier applied by bulk is saved after reloading the summary page', async () => { 
        await pricedItemsPage.selectRows(3,4);
        await pricedItemsPage.applyDiscountMultiplierButton.click();
        await pricedItemsPage.enterNewDiscountMultiplier('2.333');
        await pricedItemsPage.changeMultiplierButton.click();
        reloadSummary();
        
        const displayedDiscountMultiplierRow3 = await pricedItemsPage.getRequiredCellValue(3, PricedItemsGridColumns.DiscountMultiplier);
        const displayedDiscountMultiplierRow4 = await pricedItemsPage.getRequiredCellValue(4, PricedItemsGridColumns.DiscountMultiplier);
        expect(displayedDiscountMultiplierRow3).toEqual('');
        expect(displayedDiscountMultiplierRow4).toEqual('2.333');
    })

})