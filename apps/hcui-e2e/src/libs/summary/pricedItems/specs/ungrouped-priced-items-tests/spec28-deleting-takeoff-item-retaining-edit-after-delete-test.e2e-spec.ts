import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils, Estimate } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Deleting items from takeoff and summary page test - Retaining edit after delete test', () => {
    const estimateName = generateUniqueName('PricedItemsDeletingItemsFromTakeOffRetainingEditAfterDeleteTest');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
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
            quantity: 189.00,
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
            sizeId: '1',
            quantity: 129,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1.000,
            netPrice: 2999.99
        },
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);

        estimate = await seeder.createEstimate(estimateName, '0000001');
        await seeder.seedDataForEstimate(
            estimate,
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

    it('Test01 - ensure that edited values are retained when items are unrolled as a result of deleting', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '78.00');
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '0.250');
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '25.000');

        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.deleteTakeoffItem(0, dataArray);
        await seeder.deleteTakeoffItem(2, dataArray);

        await browser.refresh();

        const displayedCellValuesForRow0 = await pricedItemsPage.getAllCellValuesForRow(0);
        const expectedDiscountMuliplier = formatNumber(78.00 / dataArray[1].unitPrice, '' + localisation, '1.3-3');

        expect(displayedCellValuesForRow0).toEqual([
            dataArray[1].itemType,
            dataArray[1].itemName,
            dataArray[1].sizeId,
            dataArray[1].manufacturerName,
            formatNumber(dataArray[1].quantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[1].unitPrice, localisation, '1.2-2'),
            expectedDiscountMuliplier,
            formatNumber(78.00, localisation, '1.2-2'),
            formatNumber(0.250, localisation, '1.3-3'),
            formatNumber(78.00 * dataArray[1].quantity, localisation, '1.2-2'),
            formatNumber(0.250 * dataArray[1].quantity, localisation, '1.3-3')
        ])

        const displayedCellValuesForRow1 = await pricedItemsPage.getAllCellValuesForRow(1);
        const rolledUpQuantity = formatNumber(dataArray[3].quantity + dataArray[4].quantity, localisation, '1.2-2');
        const expectedNetPrice = formatNumber(25.000 * dataArray[3].unitPrice, '' + localisation, '1.2-2');

        expect(displayedCellValuesForRow1).toEqual([
            dataArray[3].itemType,
            dataArray[3].itemName,
            dataArray[3].sizeId,
            dataArray[3].manufacturerName,
            rolledUpQuantity + ' ',
            formatNumber(dataArray[3].unitPrice, localisation, '1.2-2'),
            '25.000',
            expectedNetPrice,
            formatNumber(dataArray[3].unitLabor, localisation, '1.3-3'),
            formatNumber(parseFloat(expectedNetPrice.replace(',','')) * parseFloat(rolledUpQuantity), localisation, '1.2-2'),
            formatNumber(dataArray[3].unitLabor * parseFloat(rolledUpQuantity), localisation, '1.3-3')
        ])
    })
})