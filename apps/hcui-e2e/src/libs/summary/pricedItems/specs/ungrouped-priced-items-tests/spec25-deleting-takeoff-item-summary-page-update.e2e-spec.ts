import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils, Estimate } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { browser, ExpectedConditions } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { SecondaryNavigationPage } from "../../../../common/pages/secondary-navigation.page";

describe('Ungrouped Priced Items - Deleting items from takeoff and summary page tests', () => {
    const estimateName = generateUniqueName('PricedItemsDeletingItemsFromTakeOffSummaryTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const localisation = 'en-US';
    let estimate: Estimate;
    const dataArray = [
        // {
        //     id: '0',
        //     fittingEntryId: "5",
        //     systemName: 'Chilled Water (Return)',
        //     materialName: 'Copper',
        //     manufacturerName: 'Cambridge-Lee',
        //     itemType: 'Pipe',
        //     itemName: 'Type L Hard Copper Tube PE',
        //     sizeId: '1',
        //     quantity: 189,
        //     unitPrice: 6.54,
        //     unitLabor: 0.0455,
        //     discountMultiplier: 1.000,
        //     netPrice: 6.54
        // },
        {
            id: '0',
            fittingEntryId: "1",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Nibco',
            itemType: 'Elbow',
            itemName: '907 90 Elbow CxC',
            sizeId: '2',
            quantity: 34,
            unitPrice: 68.58,
            discountMultiplier: 1.000,
            unitLabor:0.293,
            netPrice: 68.58
        },
        {
            id: '1',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Generic Pipe',
            itemName: 'A53 ERW Std Wt Blk Grv',
            sizeId: '1',
            quantity: 193,
            unitPrice: 0.00,
            unitLabor: 0.060,
            discountMultiplier: null,
            netPrice: 0.00
        },
        // {
        //     id: '3',
        //     fittingEntryId: "1",
        //     systemName: 'Heating Hot Water (Return)',
        //     materialName: 'Carbon Steel',
        //     manufacturerName: 'WeldBend',
        //     itemType: 'Elbow',
        //     itemName: 'CS 90 3D-LR Elbow STD',
        //     sizeId: '1',
        //     quantity: 129,
        //     unitPrice: 2999.99,
        //     unitLabor: 1.027,
        //     discountMultiplier: 1.000,
        //     netPrice: 2999.99
        // },
        // {
        //     id: '4',
        //     fittingEntryId: "2",
        //     systemName: 'Chilled Water (Return)',
        //     materialName: 'Ductile Iron',
        //     manufacturerName: 'Victaulic',
        //     itemType: 'Tee',
        //     itemName: 'VIC 20 Tee',
        //     sizeId: '2',
        //     quantity: 56,
        //     unitPrice: 10.00,
        //     discountMultiplier: 1.000,
        //     netPrice: 10.00,
        //     unitLabor: 0.333,
        // },
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        
        estimate = await seeder.createEstimate(estimateName, '0000001');
        await seeder.seedDaataForEstimate(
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

    afterAll(() => {
       // deleteAllEstimates();
    })

    it('Test 1 - ensure that summary page is updated when an item is deleted from takeoff', async () => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        //await seeder.deleteTakeoffItem(1, dataArray);

        //await browser.refresh();

        // const displayedCellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(0);

        // expect(displayedCellValuesForRow).toEqual([
        //     dataArray[0].itemType,
        //     dataArray[0].itemName,
        //     dataArray[0].sizeId,
        //     dataArray[0].manufacturerName,
        //     formatNumber(dataArray[0].quantity, localisation, '1.2-2') + ' ',
        //     formatNumber(dataArray[0].unitPrice, localisation, '1.2-2'),
        //     formatNumber(dataArray[0].discountMultiplier, localisation, '1.3-3'),
        //     formatNumber(dataArray[0].unitPrice * dataArray[0].discountMultiplier, localisation, '1.2-2'),
        //     formatNumber(dataArray[0].unitLabor, localisation, '1.3-3'),
        //     formatNumber(dataArray[0].unitPrice * dataArray[0].discountMultiplier * dataArray[0].quantity, localisation, '1.2-2'),
        //     formatNumber(dataArray[0].quantity * dataArray[0].unitLabor, 'en-US', '1.3-3')
        // ])
    })
})