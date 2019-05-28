import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";

describe('Priced Items - Multi level grouping Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsMultiLevelGroupingTests');
    const seeder = new SeedDataUtils();
    const fileName1 = 'E1.1 - Trimble WCO.pdf';
    const fileName2 = 'E2.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "5",
            drawingName: 'E1.1 - Trimble WCO Page 1',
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
            drawingName: 'E1.1 - Trimble WCO Page 1',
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
            id: '3',
            fittingEntryId: "1",
            drawingName: 'E2.1 - Trimble WCO Page 1',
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
            id: '4',
            fittingEntryId: "1",
            drawingName: 'E2.1 - Trimble WCO Page 1',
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
            id: '5',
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

        const estimate = await seeder.createEstimate(estimateName,'0000001');

        await seeder.seedDaataForEstimate(
            estimate,
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName1,
            dataArray.slice(0,3));

        await seeder.seedDaataForEstimate(
            estimate,
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName2,
            dataArray.slice(3,6));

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

    it('Test 1 - ensure that correct number of group header rows for Drawing group are displayed', () => {
        expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.Drawing)).toEqual(3);
    })

    it('Test 2 - ensure that correct number of group header rows for System group are displayed', () => {
        pricedItemsPage.expandGroup('');
        pricedItemsPage.expandGroup('E1.1 - Trimble WCO');
        pricedItemsPage.expandGroup('E2.1 - Trimble WCO');

        expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.System)).toEqual(4);

        pricedItemsPage.collapseGroup('');
        pricedItemsPage.collapseGroup('E1.1 - Trimble WCO');
        pricedItemsPage.collapseGroup('E2.1 - Trimble WCO');
    })

    it('Test 3 - ensure that correct number of rows are displayed under each group - Group 1', () => {
        pricedItemsPage.expandGroup('');
        pricedItemsPage.expandGroup(',');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        pricedItemsPage.collapseGroup('');
    })

    it('Test 4 - ensure that correct number of rows are displayed under each group - Group 2', () => {
        pricedItemsPage.expandGroup('E1.1 - Trimble WCO');
        pricedItemsPage.expandGroup('E1.1 - Trimble WCO,Chilled Water (Return)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        pricedItemsPage.collapseGroup('E1.1 - Trimble WCO');
    })

    it('Test 5 - ensure that correct number of rows are displayed under each group - Group 3', () => {
        pricedItemsPage.expandGroup('E2.1 - Trimble WCO');
        pricedItemsPage.expandGroup('E2.1 - Trimble WCO,Chilled Water (Return)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        pricedItemsPage.collapseGroup('E2.1 - Trimble WCO,Chilled Water (Return)');

        pricedItemsPage.expandGroup('E2.1 - Trimble WCO,Heating Hot Water (Return)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        pricedItemsPage.collapseGroup('E2.1 - Trimble WCO,Heating Hot Water (Return)');
        pricedItemsPage.collapseGroup('E2.1 - Trimble WCO');
    })
});