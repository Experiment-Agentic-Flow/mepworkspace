import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils, Estimate } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { browser, ExpectedConditions } from "protractor";

describe('Ungrouped Priced Items - Adding priced items from takeoff tests', () => {
    const estimateName = generateUniqueName('PricedItemsAddingNewItemFromTakeOffTests');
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
    ]

    beforeAll(async (done) => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);
        estimate = await seeder.createEstimate(estimateName, '0000001');
        await seeder.seedDaataForEstimate(
            estimate,
            fileName,
            dataArray);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        done();
    })

    afterAll(() => {
        // deleteAllEstimates();
    })

    it('Test 1 - ensure that new item, same as an existing item but different SIZE, is added successfully from takeoff', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '9.00');
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '24.000');
        
        const newPricedItem = [{
            id: '6',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '4',
            quantity: 189.999,
            unitPrice: 16.54,
            unitLabor: 0.050,
            discountMultiplier: 1.000,
            netPrice: 16.54
        }]

        await seeder.login(process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);
        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);
        await seeder.uploadTakeoffForExistingEstimate(estimate, fileName, newPricedItem);

        await browser.refresh();

        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.Labor)).toBeTruthy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.NetPrice)).toBeTruthy();

        const expectedNetPrice = formatNumber(newPricedItem[0].discountMultiplier * newPricedItem[0].unitPrice, localisation, '1.2-2');
        const totalPrice = formatNumber(parseFloat(expectedNetPrice.replace(/,/g,'')) * newPricedItem[0].quantity, localisation, '1.2-2');
  
        expect(pricedItemsPage.getAllCellValuesForRow(1)).toEqual([
            newPricedItem[0].itemType,
            newPricedItem[0].itemName,
            newPricedItem[0].sizeId,
            newPricedItem[0].manufacturerName,
            formatNumber(newPricedItem[0].quantity, localisation, '1.2-2') + ' ',
            formatNumber(newPricedItem[0].unitPrice, localisation, '1.2-2'),
            formatNumber(newPricedItem[0].discountMultiplier, localisation, '1.3-3'),
            expectedNetPrice,
            formatNumber(newPricedItem[0].unitLabor, localisation, '1.3-3'),
            totalPrice,
            formatNumber(newPricedItem[0].quantity * newPricedItem[0].unitLabor, 'en-US', '1.3-3')
        ]);
    })

    it('Test 2 - ensure that new item, same as an existing item but different QUANTITY, is added successfully from takeoff - rollup same items test', async () => {
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '1.00');
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, dataArray[0].unitLabor);

        const newPricedItem = [{
            id: '7',
            fittingEntryId: "1",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '4',
            quantity: 34.00,
            unitPrice: 4589.99,
            unitLabor: 2.333,
            discountMultiplier: 1.000,
            netPrice: 4589.99
        }]

        await seeder.login(process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);
        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);
        await seeder.uploadTakeoffForExistingEstimate(estimate, fileName, newPricedItem);

        await browser.refresh();

        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.Labor)).toBeTruthy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(0, PricedItemsGridColumns.NetPrice)).toBeTruthy();

        const expectedNetPrice = formatNumber(newPricedItem[0].discountMultiplier * newPricedItem[0].unitPrice, localisation, '1.2-2');
        const rolledupQuantity = parseFloat(formatNumber(newPricedItem[0].quantity, localisation, '1.2-2')) + dataArray[4].quantity;
      
        expect(pricedItemsPage.getAllCellValuesForRow(3)).toEqual([
            newPricedItem[0].itemType,
            newPricedItem[0].itemName,
            newPricedItem[0].sizeId,
            newPricedItem[0].manufacturerName,
            formatNumber(rolledupQuantity, localisation, '1.2-2') + ' ',
            formatNumber(newPricedItem[0].unitPrice, localisation, '1.2-2'),
            formatNumber(newPricedItem[0].discountMultiplier, localisation, '1.3-3'),
            expectedNetPrice,
            formatNumber(newPricedItem[0].unitLabor, localisation, '1.3-3'),
            formatNumber(parseFloat(expectedNetPrice.replace(/,/g,'')) * rolledupQuantity, localisation, '1.2-2'),
            formatNumber(newPricedItem[0].unitLabor * rolledupQuantity, localisation, '1.3-3')
        ]);
    })

    it('Test 3 - ensure that item size can be updated successfully from takeoff - unroll test', async () => {
        await pricedItemsPage.enterNewValueInGridCell(4, PricedItemsGridColumns.NetPrice, '9.00');
        await pricedItemsPage.enterNewValueInGridCell(4, PricedItemsGridColumns.Labor, '24.000');
        
        const newPricedItem = [{
            id: '0',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1/2',
            quantity: 189,
            unitPrice: 3.54,
            unitLabor: 0.040,
            discountMultiplier: 1.000,
            netPrice: 3.54
        }]

        await seeder.login(process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);
        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);
        await seeder.uploadTakeoffForExistingEstimate(estimate, fileName, newPricedItem);

        await browser.refresh();

        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(4, PricedItemsGridColumns.Labor)).toBeTruthy();
        await expect(pricedItemsPage.isCorrectTextColorDisplayedForCellValue(4, PricedItemsGridColumns.NetPrice)).toBeTruthy();

        const expectedNetPrice = formatNumber(newPricedItem[0].discountMultiplier * newPricedItem[0].unitPrice, localisation, '1.2-2');
        const totalPrice = formatNumber(parseFloat(expectedNetPrice.replace(/,/g,'')) * newPricedItem[0].quantity, localisation, '1.2-2');
  
        expect(pricedItemsPage.getAllCellValuesForRow(0)).toEqual([
            newPricedItem[0].itemType,
            newPricedItem[0].itemName,
            newPricedItem[0].sizeId,
            newPricedItem[0].manufacturerName,
            formatNumber(newPricedItem[0].quantity, localisation, '1.2-2') + ' ',
            formatNumber(newPricedItem[0].unitPrice, localisation, '1.2-2'),
            formatNumber(newPricedItem[0].discountMultiplier, localisation, '1.3-3'),
            expectedNetPrice,
            formatNumber(newPricedItem[0].unitLabor, localisation, '1.3-3'),
            totalPrice,
            formatNumber(newPricedItem[0].quantity * newPricedItem[0].unitLabor, 'en-US', '1.3-3')
        ]);
    })
})