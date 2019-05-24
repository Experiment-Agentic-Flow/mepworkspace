import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { formatNumber } from "@angular/common";

describe('Priced Items - Multi level grouping and total price summary Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsMultiLevelGroupingTotalPriceSummaryTests');
    const seeder = new SeedDataUtils();
    const fileName1 = 'E1.1 - Trimble WCO.pdf';
    const fileName2 = 'E2.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    let expectedTotalPriceSummaryForGroup1, expectedTotalPriceSummaryForGroup2 = '';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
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
            id: '1',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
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
            id: '2',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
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
            id: '3',
            fittingEntryId: "3",
            drawingName: 'E2.1 - Trimble WCO Page 1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: '',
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

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        const estimate = await seeder.createEstimate(estimateName, '0000001');

        await seeder.seedDaataForEstimate(
            estimate,
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName1,
            dataArray.slice(0, 3));

        await seeder.seedDaataForEstimate(
            estimate,
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName2,
            dataArray.slice(3, 6));

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing);
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System);
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that total price summary is correct for group - group 1', async () => {
        const rolledUpQuantityForSubRow1 = dataArray[0].quantity + dataArray[1].quantity;
        const netPriceForSubRow1 = formatNumber(dataArray[0].unitPrice * dataArray[0].discountMultiplier, 'en-US', '1.2-2');
        const totalPriceForSubRow1 = formatNumber(parseFloat(netPriceForSubRow1.replace(/,/g, '')) * rolledUpQuantityForSubRow1, 'en-US', '1.2-2');
        const totalPriceSummaryForSubGroup1 = totalPriceForSubRow1;

        const netPriceForSubRow2 = formatNumber(dataArray[2].unitPrice * dataArray[2].discountMultiplier, 'en-US', '1.2-2');
        const totalPriceForSubRow2 = formatNumber(parseFloat(netPriceForSubRow2.replace(/,/g, '')) * dataArray[2].quantity, 'en-US', '1.2-2');
        const totalPriceSummaryForSubGroup2 = totalPriceForSubRow2;

        const totalPriceSummaryForGroup1= parseFloat(totalPriceSummaryForSubGroup1.replace(/,/g, '')) + parseFloat(totalPriceSummaryForSubGroup2.replace(/,/g, ''));
        expectedTotalPriceSummaryForGroup1 = formatNumber(totalPriceSummaryForGroup1, 'en-US', '1.2-2');

        const displayedTotolPriceSummaryForGroup = await pricedItemsPage.getCellValuesForGroupHeaderRow('E1.1 - Trimble WCO');

        expect(displayedTotolPriceSummaryForGroup[2]).toEqual(expectedTotalPriceSummaryForGroup1);
    })

    it('Test 2 - ensure that total price summary is correct for group - group 2', async () => {
        const netPriceForSubGroupRow = formatNumber(dataArray[3].unitPrice * dataArray[3].discountMultiplier, 'en-US', '1.2-2');
        const totalPriceForSubGroup = formatNumber(parseFloat(netPriceForSubGroupRow.replace(/,/g, '')) * dataArray[3].quantity, 'en-US', '1.2-2');
        expectedTotalPriceSummaryForGroup2 = totalPriceForSubGroup;

        const displayedTotolPriceSummaryForGroup = await pricedItemsPage.getCellValuesForGroupHeaderRow('E2.1 - Trimble WCO');

        expect(displayedTotolPriceSummaryForGroup[2]).toEqual(expectedTotalPriceSummaryForGroup2);
    })

    it('Test 3 - ensure that material total is correct', async () => {
        const materialTotal = parseFloat(expectedTotalPriceSummaryForGroup1.replace(/,/g,'')) + parseFloat(expectedTotalPriceSummaryForGroup2.replace(/,/g,''));
        const expectedMaterialTotal = formatNumber(materialTotal, 'en-US', '1.2-2');

        const displayedMaterialTotal = await pricedItemsPage.getMaterialTotal();

        expect(displayedMaterialTotal).toEqual('$'+expectedMaterialTotal);
    })
});