import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { calculateProjectTotal } from "../../utils/calculations-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Project total when Discount multiplier changed Tests ', () => {
    const pricedItemsPage = new PricedItemsPage();
    const estimateName = generateUniqueName('PricedItemsProjectTotalDiscountChangeTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    let expectedProjectTotal, totalPriceForRow1, totalPriceForRow2, totalPriceForRow3 = '';
    let rolledUpQuantityForRow1, rolledUpQuantityForRow3 = 0;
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
            id: '4',
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 0,
            unitPrice: 0.00,
            discountMultiplier: 1.000,
            netPrice: 0.00,
            unitLabor: 0.333,
        },
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            dataArray);

        rolledUpQuantityForRow1 = dataArray[0].quantity + dataArray[1].quantity;
        totalPriceForRow1 = formatNumber(rolledUpQuantityForRow1 * dataArray[0].netPrice, '' + localisation, '1.2-2');

        totalPriceForRow2 = formatNumber(dataArray[2].quantity * dataArray[2].netPrice, '' + localisation, '1.2-2');

        rolledUpQuantityForRow3 = dataArray[3].quantity + dataArray[4].quantity;
        totalPriceForRow3 = formatNumber(rolledUpQuantityForRow3 * dataArray[3].netPrice, '' + localisation, '1.2-2');

        const projectTotal = parseFloat(totalPriceForRow1.replace(/,/g, '')) + parseFloat(totalPriceForRow2.replace(/,/g, '')) + parseFloat(totalPriceForRow3.replace(/,/g, ''));

        expectedProjectTotal = formatNumber(projectTotal, '' + localisation, '1.2-2');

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

    it('Test01 - ensure that project total is correct when discount multiplier is changed when items are ungrouped', async () => {
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '99.333');

        const newNetPriceForRow2 = formatNumber(dataArray[2].unitPrice * 99.333, '' + localisation, '1.2-2');
        const newTotalPriceForRow2 = formatNumber(dataArray[2].quantity * parseFloat(newNetPriceForRow2.replace(/,/g, '')), '' + localisation, '1.2-2');

        const projectTotal = parseFloat(newTotalPriceForRow2.replace(/,/g, '')) + parseFloat(totalPriceForRow1.replace(/,/g, '')) + parseFloat(totalPriceForRow3.replace(/,/g, ''));
        expectedProjectTotal = formatNumber(projectTotal, '' + localisation, '1.2-2');

        const displayedProjectTotal = calculateProjectTotal();

        expect(displayedProjectTotal).toEqual(expectedProjectTotal);
    })

    it('Test02 - ensure that correct project total is displayed when discount multiplier is changed when items are ungrouped', () => {
        expect(pricedItemsPage.getProjectTotal()).toEqual('$' + expectedProjectTotal);
    })
})


