import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { formatNumber } from "@angular/common";

describe('Priced Items - Change net price and total price summary calculation tests', () => {
    const estimateName = generateUniqueName('PricedItemsNetPriceChangeTotalPriceSummaryTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    let expectedTotalPriceSummaryForGroupRow0, expectedTotalPriceSummaryForGroupRow1 = '';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: '1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34,
            unitPrice: 2999.99,
            discountMultiplier: 1,
            unitLabor: 1.027,
            drawingName: 'E1.1 - Trimble WCO'
        },
        {
            id: '1',
            fittingEntryId: '1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1,
            drawingName: 'E1.1 - Trimble WCO'
        },
        {
            id: '2',
            fittingEntryId: "14",
            systemName: 'Chilled Water (Return)',
            manufacturerName: '',
            materialName: 'Carbon Steel',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            quantity: 82,
            sizeId: '1',
            unitPrice: 9.34,
            unitLabor: 0.059,
            discountMultiplier: 1.000,
            netPrice: 9.34,
        },
        {
            id: '3',
            fittingEntryId: "14",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '3/4',
            quantity: 926,
            unitPrice: 8.6,
            unitLabor: 0.052,
            discountMultiplier: 1.000,
            netPrice: 8.6,
        },
    ]

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
            dataArray);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System);
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that total price summary is correct for first group - "" when net price is changed', async () => {
        pricedItemsPage.expandGroup('');
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '4333.33');

        const rolledUpQuantityForRow0 = dataArray[0].quantity + dataArray[1].quantity;
        const totalPriceForRow0 = formatNumber(rolledUpQuantityForRow0 * 4333.33, 'en-US', '1.2-2');
        expectedTotalPriceSummaryForGroupRow0 = totalPriceForRow0;

        const displayedTotalPriceSummary = await pricedItemsPage.getCellValuesForGroupHeaderRow('');

        expect(displayedTotalPriceSummary[2]).toEqual(expectedTotalPriceSummaryForGroupRow0);
        pricedItemsPage.collapseGroup('');
    })

    it('Test 2 - ensure that total price summary is correct for second group - "Chilled water (Return)" when net price is changed for one of the rows', async () => {
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '123.75');

        const netPriceForRow1 = formatNumber(dataArray[2].unitPrice * dataArray[2].discountMultiplier, 'en-US', '1.2-2');
        const totalPriceForRow1 = formatNumber(parseFloat(netPriceForRow1.replace(/,/g, '')) * dataArray[2].quantity, 'en-US', '1.2-2');

        const totalPriceForRow2 = formatNumber(123.75 * dataArray[3].quantity, 'en-US', '1.2-2');

        const totalPriceSummaryForGroupRow1 = parseFloat(totalPriceForRow1.replace(/,/g, '')) + parseFloat(totalPriceForRow2.replace(/,/g, ''));
        expectedTotalPriceSummaryForGroupRow1 = formatNumber(totalPriceSummaryForGroupRow1, 'en-US', '1.2-2');

        const displayedTotalPriceSummary = await pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled Water (Return)');

        expect(displayedTotalPriceSummary[2]).toEqual(expectedTotalPriceSummaryForGroupRow1);
        pricedItemsPage.collapseGroup('Chilled Water (Return)');
    })

    it('Test 3 - material total is correct when net price is changed', async () => {
        const materialTotal = parseFloat(expectedTotalPriceSummaryForGroupRow0.replace(/,/g, '')) + parseFloat(expectedTotalPriceSummaryForGroupRow1.replace(/,/g, ''));
        const expectedMaterialTotal = formatNumber(materialTotal, 'en-US', '1.2-2');

        const displayedMaterialTotal = await pricedItemsPage.getMaterialTotal();
        expect(displayedMaterialTotal).toEqual('$' + expectedMaterialTotal);
    })
});