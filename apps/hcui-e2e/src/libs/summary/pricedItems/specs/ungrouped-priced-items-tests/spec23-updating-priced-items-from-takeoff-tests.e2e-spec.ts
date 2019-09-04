import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils, Estimate } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { browser, ExpectedConditions } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Updating priced items from takeoff tests', () => {
    const estimateName = generateUniqueName('PricedItemsUpdatingItemFromTakeOffTests');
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
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 56,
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

    it('Test01 - ensure that quantity can be updated successfully from takeoff - rollup test', async () => {
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.DiscountMultiplier, '9.00');
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '24.000');
        
        const updatedPricedItem = [{
            id: '2',
            fittingEntryId: "1",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 78,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        }]

        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.uploadTakeoffForExistingEstimate(estimate, fileName, updatedPricedItem);

        await browser.refresh();
        
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(2, PricedItemsGridColumns.Labor)).toBeTruthy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(2, PricedItemsGridColumns.DiscountMultiplier)).toBeTruthy();

        const expectedNetPriceForRow = formatNumber(dataArray[2].unitPrice * dataArray[2].discountMultiplier, 'en-US', '1.2-2');
        const rolledupQuantity = dataArray[3].quantity + updatedPricedItem[0].quantity;
        const totalPriceForRow = formatNumber(parseFloat(expectedNetPriceForRow.replace(/,/g,'')) * rolledupQuantity, localisation, '1.2-2');

        expect(pricedItemsPage.getAllCellValuesForRow(1)).toEqual([
            updatedPricedItem[0].itemType,
            updatedPricedItem[0].itemName,
            updatedPricedItem[0].sizeId,
            updatedPricedItem[0].manufacturerName,
            formatNumber(rolledupQuantity, localisation, '1.2-2') + ' ',
            formatNumber(updatedPricedItem[0].unitPrice, localisation, '1.2-2'),
            formatNumber(updatedPricedItem[0].discountMultiplier, localisation, '1.3-3'),
            expectedNetPriceForRow,
            formatNumber(updatedPricedItem[0].unitLabor, localisation, '1.3-3'),
            totalPriceForRow,
            formatNumber(rolledupQuantity * updatedPricedItem[0].unitLabor, 'en-US', '1.3-3')
        ]);
    })

    it('Test02 - ensure that item size can be updated successfully from takeoff - unroll test', async () => {
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.DiscountMultiplier, '9.00');
        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '24.000');
        
        const updatedPricedItem = [{
            id: '0',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '5',
            quantity: 189,
            unitPrice: 3.54,
            unitLabor: 0.040,
            discountMultiplier: 1.000,
            netPrice: 3.54
        }]

        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.uploadTakeoffForExistingEstimate(estimate, fileName, updatedPricedItem);

        await browser.refresh();
                
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(3, PricedItemsGridColumns.Labor)).toBeTruthy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(3, PricedItemsGridColumns.DiscountMultiplier)).toBeTruthy();

        //unrolled row as a result of update
        const expectedNetPriceForUnrolledRow = formatNumber(dataArray[1].unitPrice * dataArray[1].discountMultiplier, 'en-US', '1.2-2');
        const totalPriceForUnrolledRow = formatNumber(parseFloat(expectedNetPriceForUnrolledRow.replace(/,/g,'')) * dataArray[1].quantity, localisation, '1.2-2');

        expect(pricedItemsPage.getAllCellValuesForRow(0)).toEqual([
            dataArray[1].itemType,
            dataArray[1].itemName,
            dataArray[1].sizeId,
            dataArray[1].manufacturerName,
            formatNumber(dataArray[1].quantity, localisation, '1.2-2') + ' ',
            formatNumber(dataArray[1].unitPrice, localisation, '1.2-2'),
            formatNumber(dataArray[1].discountMultiplier, localisation, '1.3-3'),
            expectedNetPriceForUnrolledRow,
            formatNumber(dataArray[1].unitLabor, localisation, '1.3-3'),
            totalPriceForUnrolledRow,
            formatNumber(dataArray[1].quantity * dataArray[1].unitLabor, 'en-US', '1.3-3')
        ]);

        //updated row
        const expectedNetPrice = formatNumber(updatedPricedItem[0].discountMultiplier * updatedPricedItem[0].unitPrice, localisation, '1.2-2');
        const totalPrice = formatNumber(parseFloat(expectedNetPrice.replace(/,/g,'')) * updatedPricedItem[0].quantity, localisation, '1.2-2');
  
        expect(pricedItemsPage.getAllCellValuesForRow(1)).toEqual([
            updatedPricedItem[0].itemType,
            updatedPricedItem[0].itemName,
            updatedPricedItem[0].sizeId,
            updatedPricedItem[0].manufacturerName,
            formatNumber(updatedPricedItem[0].quantity, localisation, '1.2-2') + ' ',
            formatNumber(updatedPricedItem[0].unitPrice, localisation, '1.2-2'),
            formatNumber(updatedPricedItem[0].discountMultiplier, localisation, '1.3-3'),
            expectedNetPrice,
            formatNumber(updatedPricedItem[0].unitLabor, localisation, '1.3-3'),
            totalPrice,
            formatNumber(updatedPricedItem[0].quantity * updatedPricedItem[0].unitLabor, 'en-US', '1.3-3')
        ]);
    })
})