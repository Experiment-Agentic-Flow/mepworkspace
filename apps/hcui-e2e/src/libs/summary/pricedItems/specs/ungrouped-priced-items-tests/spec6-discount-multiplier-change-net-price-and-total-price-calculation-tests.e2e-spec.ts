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

describe('Ungrouped Priced Items - Changing Discount Multiplier Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO';
    const estimateName = generateUniqueName('pricedItemsChangingDiscountMultiplierTests');
    const localisation = 'en-US';
    const dataArray = [{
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

    it('Test01 - ensure that net price is calculated correctly when discount multiplier is changed', async () => {
        await pricedItemsPage.enterNewValueInGridCell(3, PricedItemsGridColumns.DiscountMultiplier, '75.555');

        const expectedNetPrice = formatNumber(dataArray[4].unitPrice * 75.555, '' + localisation, '1.2-2');
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(3, PricedItemsGridColumns.NetPrice);

        expect(displayedNetPrice).toEqual(expectedNetPrice);
    })

    it('Test02 - ensure that net price is rounded up when discount multiplier is changed', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '2.333');

        const expectedNetPrice = formatNumber(dataArray[2].unitPrice * 2.333, '' + localisation, '1.2-2');
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice);

        expect(displayedNetPrice).toEqual(expectedNetPrice);
    })

    it('Test03 - ensure that total price is correct after discount multiplier is changed', async () => {
        const displayedTotalPrice = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.TotalPrice);

        const rolledUpQuantity = dataArray[2].quantity + dataArray[3].quantity;
        const expectedNetPrice = formatNumber(dataArray[2].unitPrice * 2.333, '' + localisation, '1.2-2').replace(/,/g, '');
        const expectedTotalPrice = formatNumber(rolledUpQuantity * parseFloat(expectedNetPrice), '' + localisation, '1.2-2')

        expect(displayedTotalPrice).toEqual(expectedTotalPrice);
    })

    it('Test04 - ensure that net price is 0 when discount multiplier is changed to 0', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '0.000');
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.NetPrice);
        expect(displayedNetPrice).toEqual('0.00');
    })
})