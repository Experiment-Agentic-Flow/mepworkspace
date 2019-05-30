import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { formatNumber } from "@angular/common";
import { SummaryPage } from "../../../pages/summary.page";
import { SecondaryNavigationPage } from "../../../../common/pages/secondary-navigation.page";

describe('Priced Items - Edited values saving Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const summaryPage = new SummaryPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimateName = generateUniqueName('PricedItemsEditedValuesSavingTests');
    const localisation = 'en-US';
    let expectedDiscountMultiplier, expectedTotalPrice, expectedProjectTotal = '';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: '',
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
            manufacturerName: '',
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
            manufacturerName: '',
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
            manufacturerName: '',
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
            manufacturerName: '',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 45,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        },
    ]

    beforeAll(async () => {
        await seeder.login(process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);
        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);
        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            dataArray);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();

        const rolledUpQuantityForRow0 = dataArray[0].quantity + dataArray[1].quantity;
        const totalPriceForRow0 = formatNumber(dataArray[0].netPrice * rolledUpQuantityForRow0, '' + localisation, '1.2-2');

        const totalPriceForRow1 = formatNumber(99.99 * dataArray[2].quantity, '' + localisation, '1.2-2');

        const rolledUpQuantityForRow2 = dataArray[3].quantity + dataArray[4].quantity;
        const totalPriceForRow2 = formatNumber(dataArray[3].netPrice * rolledUpQuantityForRow2, '' + localisation, '1.2-2');

        const projectTotal = parseFloat(totalPriceForRow0.replace(/,/g, '')) + parseFloat(totalPriceForRow1.replace(/,/g, '')) + parseFloat(totalPriceForRow2.replace(/,/g, ''));
        expectedProjectTotal = formatNumber(projectTotal, '' + localisation, '1.2-2');

        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '99.99');

        expectedDiscountMultiplier = formatNumber(99.99 / dataArray[2].unitPrice, '' + localisation, '1.3-3');
        expectedTotalPrice = formatNumber(99.99 * dataArray[2].quantity, '' + localisation, '1.2-2');

        summaryPage.clickDrawingsLink();
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that edited value of net price is saved when navigated away from summary page', async () => {
        const displayedNetPrice = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice);
        expect(displayedNetPrice).toEqual('99.99');
    })

    it('Test 2 - ensure that edited value of discount is saved when navigated away from summary page', async () => {
        const displayedDiscountMultiplier = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.DiscountMultiplier);
        expect(displayedDiscountMultiplier).toEqual(expectedDiscountMultiplier);
    })

    it('Test 3 - ensure that edited value of total price is saved when navigated away from summary page', async () => {
        const displayedTotalPrice = await pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.TotalPrice);
        expect(displayedTotalPrice).toEqual(expectedTotalPrice);
    })

    it('Test 4 - ensure that project total is saved when net price is changed and navigated away from summary page', async () => {
        const displayedProjectTotal = await pricedItemsPage.getProjectTotal();
        expect(displayedProjectTotal).toEqual('$ '+expectedProjectTotal);
    })
})