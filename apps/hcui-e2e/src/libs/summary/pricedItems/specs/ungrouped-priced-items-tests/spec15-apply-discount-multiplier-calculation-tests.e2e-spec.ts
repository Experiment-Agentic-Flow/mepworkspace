import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { calculateProjectTotal } from "../../utils/calculations-helper.util";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Apply discount multiplier calculation Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierCalculationTests');
    const fileName = 'E1.1 - Trimble WCO';
    let netPriceForRow0, netPriceForRow1, netPriceForRow2, totalPriceForRow0, totalPriceForRow1, totalPriceForRow2, expectedProjectTotal = '';
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "1",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34.00,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        },
        {
            id: '1',
            fittingEntryId: "1",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129.00,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1.000,
            netPrice: 2999.99
        },
        {
            id: '2',
            fittingEntryId: "1",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '4',
            quantity: 129.00,
            unitPrice: 4589.99,
            unitLabor: 2.333,
            discountMultiplier: 1.000,
            netPrice: 4589.99
        },
        {
            id: '3',
            fittingEntryId: "3",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Elbow',
            itemName: 'VIC 10 90 Elbow',
            sizeId: '2',
            quantity: 2.00,
            unitPrice: 49.99,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 49.99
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
            quantity: 56.00,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        },
        {
            id: '5',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 45.00,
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

    it('Test01 - ensure that discount multiplier is applied correctly when multiple rows are selected', async () => {
        await pricedItemsPage.selectRows(0, 1, 2);
        await pricedItemsPage.applyDiscountMultiplierButton.click();
        await pricedItemsPage.enterNewDiscountMultiplier(9.000);
        await pricedItemsPage.clickChangeDiscountMultiplierButton();

        const cellValues = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 0, 1, 2);
        expect(cellValues).toEqual(['9.000', '9.000', '9.000']);
    })

    it('Test02 - ensure that net price is correct after new discount mutiplier is applied', async () => {
        const cellValues = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 0, 1, 2);

        netPriceForRow0 = formatNumber(dataArray[0].unitPrice * 9.000, '' + localisation, '1.2-2');
        netPriceForRow1 = formatNumber(dataArray[3].unitPrice * 9.000, '' + localisation, '1.2-2');
        netPriceForRow2 = formatNumber(dataArray[2].unitPrice * 9.000, '' + localisation, '1.2-2');

        expect(cellValues).toEqual([netPriceForRow0, netPriceForRow1, netPriceForRow2]);
    })

    it('Test03 - ensure that total price is correct after new discount mutiplier is applied', async () => {
        const diaplyedTotalPriceForRows = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.TotalPrice, 0, 1, 2);

        const rolledUpQuantityForRow0 = dataArray[0].quantity + dataArray[1].quantity;
        totalPriceForRow0 = formatNumber(rolledUpQuantityForRow0 * parseFloat(netPriceForRow0.replace(/,/g, '')), '' + localisation, '1.2-2');

        totalPriceForRow1 = formatNumber(dataArray[3].quantity * parseFloat(netPriceForRow1.replace(/,/g, '')), '' + localisation, '1.2-2');

        totalPriceForRow2 = formatNumber(dataArray[2].quantity * parseFloat(netPriceForRow2.replace(/,/g, '')), '' + localisation, '1.2-2');

        expect(diaplyedTotalPriceForRows).toEqual([totalPriceForRow0, totalPriceForRow1, totalPriceForRow2]);
    })

    it('Test04 - ensure that project total is correct when discount multiplier is applied in bulk', async () => {
        const displayedProjectTotal = calculateProjectTotal();

        const rolledUpQuantityForRow3 = dataArray[4].quantity + dataArray[5].quantity;
        const totalPriceForRow3 = formatNumber(rolledUpQuantityForRow3 * dataArray[4].netPrice, '' + localisation, '1.2-2');

        const projectTotal = parseFloat(totalPriceForRow0.replace(/,/g, '')) + parseFloat(totalPriceForRow1.replace(/,/g, '')) + parseFloat(totalPriceForRow2.replace(/,/g, '')) + parseFloat(totalPriceForRow3.replace(/,/g, ''));
        expectedProjectTotal = formatNumber(projectTotal, '' + localisation, '1.2-2');

        expect(displayedProjectTotal).toEqual(expectedProjectTotal);
    })

    it('Test05 - ensure that displayed project total is correct when discount multiplier is applied in bulk', async () => {
        expect(pricedItemsPage.getProjectTotal()).toEqual('$' + expectedProjectTotal);
    })

    it('Test06 - ensure that when bulk update discount multiplier is not applied to 0 priced items and total price is not changed and discount multiplier is blank', async () => {
        await pricedItemsPage.selectRows(3);
        await pricedItemsPage.applyDiscountMultiplierButton.click();
        await pricedItemsPage.enterNewDiscountMultiplier('11.00');
        await pricedItemsPage.changeMultiplierButton.click();

        const rolledUpQuantityForRow4 = dataArray[4].quantity + dataArray[5].quantity;
        const totalPriceForRow4 = formatNumber(rolledUpQuantityForRow4 * dataArray[4].netPrice, '' + localisation, '1.2-2');
        const totalLaborForRow4 = formatNumber(rolledUpQuantityForRow4 * dataArray[4].unitLabor, '' + localisation, '1.3-3');

        expect(pricedItemsPage.getAllCellValuesForRow(3)).toEqual([
            dataArray[4].itemType,
            dataArray[4].itemName,
            dataArray[4].sizeId,
            dataArray[4].manufacturerName,
            formatNumber(rolledUpQuantityForRow4, '' + localisation, '1.2-2')+' ',
            formatNumber(dataArray[4].unitPrice, '' + localisation, '1.2-2'),
            '',
            formatNumber(dataArray[4].netPrice, '' + localisation, '1.2-2'),
            formatNumber(dataArray[4].unitLabor, '' + localisation, '1.3-3'),
            totalPriceForRow4,
            totalLaborForRow4]);
    })
})