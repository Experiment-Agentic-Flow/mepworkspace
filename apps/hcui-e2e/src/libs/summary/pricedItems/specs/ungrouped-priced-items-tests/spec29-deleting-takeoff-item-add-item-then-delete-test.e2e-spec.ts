import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils, Estimate } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Deleting items from takeoff and summary page test - Adding a new item and then deleting existing items', () => {
    const estimateName = generateUniqueName('PricedItemsDeletingItemsFromTakeOffAddingAndDeletingItemTest');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const localisation = 'en-US';
    let estimate: Estimate;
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
            quantity: 0.00,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '1',
            fittingEntryId: "1",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 0.00,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        },
        {
            id: '2',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 0.00,
            unitPrice: 10.00,
            discountMultiplier: 1.000,
            netPrice: 10.00,
            unitLabor: 0.333,
        },
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);

        estimate = await seeder.createEstimate(estimateName, '0000001');
        await seeder.seedDaataForEstimate(
            estimate,
            fileName,
            dataArray.slice(0, 2));

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that summary page is updated when an item is deleted from takeoff - adding an item and deleting existing 2', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '90.00');
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '25.000');

        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.seedDaataForEstimate(
            estimate,
            fileName,
            dataArray.slice(2,3));

        await seeder.deleteTakeoffItem(0, dataArray);
        await seeder.deleteTakeoffItem(1, dataArray);

        await browser.refresh();

        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(1);

        // const displayedCellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(0);
        // const rolledUpQuantity = formatNumber(dataArray[2].quantity + dataArray[3].quantity + dataArray[4].quantity, localisation, '1.2-2');

        // expect(displayedCellValuesForRow).toEqual([
        //     dataArray[2].itemType,
        //     dataArray[2].itemName,
        //     dataArray[2].sizeId,
        //     dataArray[2].manufacturerName,
        //     formatNumber(parseFloat(rolledUpQuantity), localisation, '1.2-2') + ' ',
        //     formatNumber(dataArray[2].unitPrice, localisation, '1.2-2'),
        //     formatNumber(dataArray[2].discountMultiplier, localisation, '1.3-3'),
        //     formatNumber(dataArray[2].unitPrice * dataArray[2].discountMultiplier, localisation, '1.2-2'),
        //     formatNumber(dataArray[2].unitLabor, localisation, '1.3-3'),
        //     formatNumber(dataArray[2].unitPrice * dataArray[2].discountMultiplier * parseFloat(rolledUpQuantity), localisation, '1.2-2'),
        //     formatNumber(dataArray[2].unitLabor * parseFloat(rolledUpQuantity), localisation, '1.3-3')
        // ])
    })
})