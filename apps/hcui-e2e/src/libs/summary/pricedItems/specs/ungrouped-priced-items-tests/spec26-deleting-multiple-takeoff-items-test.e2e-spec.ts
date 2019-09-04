import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils, Estimate } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Deleting multiple items from takeoff test', () => {
    const estimateName = generateUniqueName('PricedItemsDeletingMultipleItemsFromTakeOffTest');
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

    it('Test01 - ensure that summary page is updated when multiple items are deleted from takeoff', async () => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.deleteTakeoffItem(0, dataArray);
        await seeder.deleteTakeoffItem(3, dataArray);
        await seeder.deleteTakeoffItem(4, dataArray);

        await browser.refresh();

        const displayedCellValuesForRow0 = await pricedItemsPage.getAllCellValuesForRow(0);

        expect(displayedCellValuesForRow0).toEqual([
            dataArray[1].itemType,
            dataArray[1].itemName,
            dataArray[1].sizeId,
            dataArray[1].manufacturerName,
            formatNumber(dataArray[1].quantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[1].unitPrice, localisation, '1.2-2'),
            formatNumber(dataArray[1].discountMultiplier, localisation, '1.3-3'),
            formatNumber(dataArray[1].unitPrice * dataArray[1].discountMultiplier, localisation, '1.2-2'),
            formatNumber(dataArray[1].unitLabor, localisation, '1.3-3'),
            formatNumber(dataArray[1].unitPrice * dataArray[1].discountMultiplier * dataArray[1].quantity, localisation, '1.2-2'),
            formatNumber(dataArray[1].unitLabor * dataArray[1].quantity, localisation, '1.3-3')
        ])

        const displayedCellValuesForRow1 = await pricedItemsPage.getAllCellValuesForRow(1);

        expect(displayedCellValuesForRow1).toEqual([
            dataArray[2].itemType,
            dataArray[2].itemName,
            dataArray[2].sizeId,
            dataArray[2].manufacturerName,
            formatNumber(dataArray[2].quantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[2].unitPrice, localisation, '1.2-2'),
            formatNumber(dataArray[2].discountMultiplier, localisation, '1.3-3'),
            formatNumber(dataArray[2].unitPrice * dataArray[2].discountMultiplier, localisation, '1.2-2'),
            formatNumber(dataArray[2].unitLabor, localisation, '1.3-3'),
            formatNumber(dataArray[2].unitPrice * dataArray[2].discountMultiplier * dataArray[2].quantity, localisation, '1.2-2'),
            formatNumber(dataArray[2].unitLabor * dataArray[2].quantity, localisation, '1.3-3')
        ])
    })
})