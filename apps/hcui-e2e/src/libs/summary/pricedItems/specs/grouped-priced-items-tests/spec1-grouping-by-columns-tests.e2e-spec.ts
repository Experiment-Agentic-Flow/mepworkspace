import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { browser } from "protractor";

describe('Grouped Priced Items - Grouping extension Tests', () => {
    const estimateName = generateUniqueName('PricedItemsGroupingExtensionTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    const dataArray = [
        {
            id: '0',
            fittingEntryId: '1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34.00,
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
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129.00,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1,
            drawingName: 'E1.1 - Trimble WCO'
        },
        {
            id: '2',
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
        },
        {
            id: '3',
            fittingEntryId: "4",
            systemName: 'Heating Hot Water (Return)',
            drawingName: 'E1.1 - Trimble WCO Page 1',
            materialName: 'Brass',
            manufacturerName: 'Uponor',
            itemType: 'Pipe',
            itemName: 'B43 SMLS STD Red Brass Pipe Thrd',
            sizeId: '1',
            quantity: 789.00,
            unitPrice: 56.66,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 56.66,
        },
        {
            id: '4',
            fittingEntryId: "17",
            systemName: 'Potable Water, Cold',
            materialName: 'Copper',
            manufacturerName: 'Viega',
            itemType: 'Elbow',
            itemName: 'CU 2916 90 Elbow PR',
            sizeId: '1/2',
            quantity: 78.00,
            unitPrice: 4.02,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 4.02,
        },
        {
            id: '5',
            fittingEntryId: "17",
            systemName: 'Potable Water, Cold',
            materialName: 'Copper',
            manufacturerName: 'Viega',
            itemType: 'Elbow',
            itemName: 'CU 2916 90 Elbow PR',
            sizeId: '1/2',
            quantity: 78.00,
            unitPrice: 4.02,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 4.02,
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
        await browser.refresh();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that group picker is displayed', () => {
        expect(groupingDropDownList.groupPicker.isDisplayed()).toBeTruthy();
    })

    it('Test 2 - ensure that correct number of group by columns are displayed in the group picker list', async () => {
        await groupingDropDownList.displayGroupPickerDropDownList();
        await expect(groupingDropDownList.allGrouptemsInTheList.count()).toEqual(5);
        await groupingDropDownList.closeGroupPickerDropDownList();
    })

    it('Test 3 - ensure that group by column names are correct in the group picker list', async () => {
        await groupingDropDownList.displayGroupPickerDropDownList();
        await expect(groupingDropDownList.getGroupByColumnNamesInGroupPickerList()).toEqual(['Drawing', 'System', 'Material', 'Item Type', 'Manufacturer']);
        await groupingDropDownList.closeGroupPickerDropDownList();
    })

    it('Test 4 - ensure that column header can be dragged and dropped ', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System);
        const headerText = await pricedItemsPage.getColumnHeadersInGrid();
        expect(headerText).toEqual([' ', '',
            'Item Type',
            'Item Description',
            'Size',
            'Manufacturer',
            'Quantity',
            'Price ($)',
            'Discount\nMultiplier',
            'Net\nPrice ($)',
            'Labor\n(hrs)',
            'Total\nPrice ($)',
            'Total\nLabor (hrs)'])
    })

    it('Test 5 - ensure that correct number of group header rows are displayed after grouping', async () => {
        await expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.System)).toEqual(3);
    })

    it('Test 6 - ensure that group headers are correct after grouping', async () => {
        await expect(pricedItemsPage.getAllGroupHeadersGroupedByColumn(PricedItemsGridColumns.System)).toEqual(['Chilled Water (Return)', 'Heating Hot Water (Return)', 'Potable Water, Cold']);
    })

    it('Test 7 - ensure that correct number of rows are displayed for "Chilled Water (Return)" system group', () => {
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
        pricedItemsPage.collapseGroup('Chilled Water (Return)');
    })

    it('Test 8 - ensure that correct number of rows are displayed for "Heating Hot Water (Return)" system group', () => {
        pricedItemsPage.expandGroup('Heating Hot Water (Return)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
        pricedItemsPage.collapseGroup('Heating Hot Water (Return)');
    })

    it('Test 9 - ensure that correct number of rows are displayed for "Potable Water, Cold" system group', () => {
        pricedItemsPage.expandGroup('Potable Water, Cold');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        pricedItemsPage.collapseGroup('Potable Water, Cold');
    })

    it('Test 10 - ensure that net price grid cell is not editable when items are grouped', () => {
        pricedItemsPage.expandGroup('Potable Water, Cold');
        expect(pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.NetPrice)).toBeFalsy();
        pricedItemsPage.collapseGroup('Potable Water, Cold');
    })

    it('Test 11 - ensure that discount multiplier grid cell is not editable when items are grouped', () => {
        pricedItemsPage.expandGroup('Heating Hot Water (Return)');
        expect(pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.DiscountMultiplier)).toBeFalsy();
        pricedItemsPage.collapseGroup('Heating Hot Water (Return)');
    })

    it('Test 12 - ensure that labor grid cell is not editable when items are grouped', () => {
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        expect(pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.DiscountMultiplier)).toBeFalsy();
        pricedItemsPage.collapseGroup('Chilled Water (Return)');
    })

    it('Test 13 - ensure that apply discount multiplier button is not displayed when items are grouped', async () => {
        await pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 14 - ensure that correct number of rows are displayed when items are ungrouped', async () => {
        await groupingDropDownList.ungroupByColumn(PricedItemsGridColumns.System);
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(4);
    });
});