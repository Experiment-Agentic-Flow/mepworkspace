import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { browser, ExpectedConditions } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Roll up same items tests', () => {
    const estimateName = generateUniqueName('PricedItemsRollUpSameItemsTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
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
        }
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

    it('Test01 - ensure that correct number of rows are displayed', () => {
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(5);
    })

    it('Test02 - ensure that grid values are correct for row 0', async () => {
        const cellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(0);

        const rolledUpQuantity = dataArray[0].quantity + dataArray[1].quantity;
        const totalPrice = formatNumber(rolledUpQuantity * dataArray[0].netPrice, '' + localisation, '1.2-2');
        const totalLabor = formatNumber(rolledUpQuantity * dataArray[0].unitLabor, '' + localisation, '1.3-3');

        expect(cellValuesForRow).toEqual([
            dataArray[0].itemType,
            dataArray[0].itemName,
            dataArray[0].sizeId,
            dataArray[0].manufacturerName,
            formatNumber(rolledUpQuantity, '' + localisation, '1.2-2') + ' ',
            formatNumber(dataArray[0].unitPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[0].discountMultiplier, '' + localisation, '1.3-3'),
            formatNumber(dataArray[0].netPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[0].unitLabor, '' + localisation, '1.3-3'),
            totalPrice,
            totalLabor]);
    })

    it('Test03 - ensure that grid values are correct for row 1', async () => {
        const cellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(1);


        const rolledUpQuantity = dataArray[2].quantity + dataArray[3].quantity;
        const totalPrice = formatNumber(rolledUpQuantity * dataArray[2].netPrice, '' + localisation, '1.2-2');
        const totalLabor = formatNumber(rolledUpQuantity * dataArray[2].unitLabor, '' + localisation, '1.3-3');

        expect(cellValuesForRow).toEqual([
            dataArray[2].itemType,
            dataArray[2].itemName,
            dataArray[2].sizeId,
            dataArray[2].manufacturerName,
            formatNumber(rolledUpQuantity, '' + localisation, '1.2-2') + ' ',
            formatNumber(dataArray[2].unitPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[2].discountMultiplier, '' + localisation, '1.3-3'),
            formatNumber(dataArray[2].netPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[2].unitLabor, '' + localisation, '1.3-3'),
            totalPrice,
            totalLabor]);
    })

    it('Test04 - ensure that grid values are correct for row 2', async () => {
        const cellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(2);

        const totalPrice = formatNumber(dataArray[5].quantity * dataArray[5].netPrice, '' + localisation, '1.2-2');
        const totalLabor = formatNumber(dataArray[5].quantity * dataArray[5].unitLabor, '' + localisation, '1.3-3');

        expect(cellValuesForRow).toEqual([
            dataArray[5].itemType,
            dataArray[5].itemName,
            dataArray[5].sizeId,
            dataArray[5].manufacturerName,
            formatNumber(dataArray[5].quantity, '' + localisation, '1.2-2') + ' ',
            formatNumber(dataArray[5].unitPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[5].discountMultiplier, '' + localisation, '1.3-3'),
            formatNumber(dataArray[5].netPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[5].unitLabor, '' + localisation, '1.3-3'),
            totalPrice,
            totalLabor]);
    })

    it('Test05 - ensure that grid values are correct for row 3', async () => {
        const cellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(3);

        const totalPrice = formatNumber(dataArray[4].quantity * dataArray[4].netPrice, '' + localisation, '1.2-2');
        const totalLabor = formatNumber(dataArray[4].quantity * dataArray[4].unitLabor, '' + localisation, '1.3-3');

        expect(cellValuesForRow).toEqual([
            dataArray[4].itemType,
            dataArray[4].itemName,
            dataArray[4].sizeId,
            dataArray[4].manufacturerName,
            formatNumber(dataArray[4].quantity, '' + localisation, '1.2-2') + ' ',
            formatNumber(dataArray[4].unitPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[4].discountMultiplier, '' + localisation, '1.3-3'),
            formatNumber(dataArray[4].netPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[4].unitLabor, '' + localisation, '1.3-3'),
            totalPrice,
            totalLabor]);
    })

    it('Test06 - ensure that grid values are correct for row 4', async () => {
        const cellValuesForRow = await pricedItemsPage.getAllCellValuesForRow(4);

        const rolledUpQuantity = dataArray[6].quantity + dataArray[7].quantity;
        const totalPrice = formatNumber(rolledUpQuantity * dataArray[6].netPrice, '' + localisation, '1.2-2');
        const totalLabor = formatNumber(rolledUpQuantity * dataArray[6].unitLabor, '' + localisation, '1.3-3');

        expect(cellValuesForRow).toEqual([
            dataArray[6].itemType,
            dataArray[6].itemName,
            dataArray[6].sizeId,
            dataArray[6].manufacturerName,
            formatNumber(rolledUpQuantity, '' + localisation, '1.2-2') + ' ',
            formatNumber(dataArray[6].unitPrice, '' + localisation, '1.2-2'),
            '',
            formatNumber(dataArray[6].netPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[6].unitLabor, '' + localisation, '1.3-3'),
            totalPrice,
            totalLabor]);
    })

})