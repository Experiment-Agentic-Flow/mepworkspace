import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { formatNumber } from "@angular/common";

describe('Priced Items - Change labor and total labor summary Tests', () => {
    const estimateName = generateUniqueName('PricedItemsChangeLaborAndTotalLaborSummaryTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    let expectedTotalLaborSummaryForGroupRow0, expectedTotalLaborSummaryForGroupRow1 = '';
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
        await pricedItemsPage.sortByColumn(PricedItemsGridColumns.ItemDescription);
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System);
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that total labor summary is correct for first group - ""', async () => {
        pricedItemsPage.expandGroup('');
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, 24.750);

        const rolledUpQuantityForRow0 = dataArray[0].quantity + dataArray[1].quantity;
        const totalLaborForRow0 = formatNumber(24.750 * rolledUpQuantityForRow0, 'en-US', '1.3-3');

        expectedTotalLaborSummaryForGroupRow0 = totalLaborForRow0;

        const displayedTotalLaborSummary = await pricedItemsPage.getCellValuesForGroupHeaderRow('');

        expect(displayedTotalLaborSummary[3]).toEqual(expectedTotalLaborSummaryForGroupRow0);

        pricedItemsPage.collapseGroup('');
    })

    it('Test 2 - ensure that total labor summary is correct for second group - "Chilled water (Return)"', async () => {
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '0.750');

        const totalLaborForRow1 = formatNumber(dataArray[2].unitLabor * dataArray[2].quantity, 'en-US', '1.3-3');

        const totalLaborForRow2 = formatNumber(0.750 * dataArray[3].quantity, 'en-US', '1.3-3');

        const totalLaborSummaryForGroupRow1 = parseFloat(totalLaborForRow1.replace(/,/g, '')) + parseFloat(totalLaborForRow2.replace(/,/g, ''));
        expectedTotalLaborSummaryForGroupRow1 = formatNumber(totalLaborSummaryForGroupRow1, 'en-US', '1.3-3');

        const displayedTotalLaborSummary = await pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled Water (Return)');

        expect(displayedTotalLaborSummary[3]).toEqual(expectedTotalLaborSummaryForGroupRow1);
    })

    it('Test 3 - ensure that total labor on the footer is correct after labor is changed', async () => {
        const laborTotal = parseFloat(expectedTotalLaborSummaryForGroupRow0.replace(/,/g, '')) + parseFloat(expectedTotalLaborSummaryForGroupRow1.replace(/,/g, ''));
        const expectedLaborTotal = formatNumber(laborTotal, 'en-US', '1.3-3');

        const displayedLaborTotal = pricedItemsPage.getLaborTotal();
        expect(displayedLaborTotal).toEqual(expectedLaborTotal + ' hrs');
    })
});