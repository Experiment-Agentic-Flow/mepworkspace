import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Changing Net Price Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO';
    const estimateName = generateUniqueName('pricedItemsChangingNetPriceTests');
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
            fittingEntryId: "1",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1.000,
            netPrice: 2999.99
        },
        {
            id: '4',
            fittingEntryId: "1",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '4',
            quantity: 129,
            unitPrice: 4589.99,
            unitLabor: 2.333,
            discountMultiplier: 1.000,
            netPrice: 4589.99
        },
        {
            id: '5',
            fittingEntryId: "3",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Elbow',
            itemName: 'VIC 10 90 Elbow',
            sizeId: '2',
            quantity: 2,
            unitPrice: 49.99,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 49.99
        },
        {
            id: '6',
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
            id: '7',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 45,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        }]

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

    it('Test01 - ensure that discount multiplier is calculated correctly when net price is changed', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '99.99');
        const displayedDiscountMultiplier = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.DiscountMultiplier);
        expect(displayedDiscountMultiplier).toEqual(formatNumber(99.99 / dataArray[2].unitPrice, '' + localisation, '1.3-3'));
    })

    it('Test02 - ensure that total price is correct after net price is changed - rolledUpQuantity test', async () => {
        const rolledUpQuantity = dataArray[2].quantity + dataArray[3].quantity;
        const expectedTotalPrice = formatNumber(99.99 * rolledUpQuantity, '' + localisation, '1.2-2');
        const displayedTotalPrice = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.TotalPrice);
        expect(displayedTotalPrice).toEqual(expectedTotalPrice)
    })

    it('Test03 - ensure that discount multiplier is rounded up to nearest value when net price is changed', async () => {
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.NetPrice, '16000.00');
        const expectedDiscountMultiplier = formatNumber(16000.00 / dataArray[5].unitPrice, '' + localisation, '1.3-3');
        const displayedDiscountMultiplier = await pricedItemsPage.getRequiredCellValue(2, PricedItemsGridColumns.DiscountMultiplier);
        expect(displayedDiscountMultiplier).toEqual(expectedDiscountMultiplier);
    })

    it('Test04 - ensure that discount multiplier is 0 when net price is 0', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '0');
        const displayedDiscountMultiplier = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.DiscountMultiplier);
        expect(displayedDiscountMultiplier).toEqual('0.000');
    })

    it('Test05 - ensure that total Price is 0 when net price is 0', async () => {
        const rolledUpQuantity = dataArray[2].quantity + dataArray[3].quantity;
        const expectedTotalPrice = formatNumber(0.00 * rolledUpQuantity, '' + localisation, '1.2-2');
        const displayedTotalPrice = await  pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.TotalPrice);
        expect(displayedTotalPrice).toEqual(expectedTotalPrice);
    })

    it('Test06 - ensure that net price can be changed and total price is correct when discount multiplier is blank', async () => {
        await pricedItemsPage.enterNewValueInGridCell(4, PricedItemsGridColumns.NetPrice, '99.99');
        const rolledUpQuantity = dataArray[6].quantity + dataArray[7].quantity;
        const expectedTotalPrice = formatNumber(99.99 * rolledUpQuantity, '' + localisation, '1.2-2');
        const displayedTotalPrice = await  pricedItemsPage.getRequiredCellValue(4, PricedItemsGridColumns.TotalPrice);
        expect(displayedTotalPrice).toEqual(expectedTotalPrice);
    })

})