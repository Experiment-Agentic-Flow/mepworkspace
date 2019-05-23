import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";

describe('Priced Items - Grouping extension Tests', () => {
    const estimateName = generateUniqueName('PricedItemsGroupingExtensionTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
            takeoffData);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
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
        await expect(groupingDropDownList.verifyNumberOfGroupByColumnsInGroupPickerList()).toEqual(5);
        await groupingDropDownList.closeGroupPickerDropDownList();
    })

    it('Test 3 - ensure that group by column names are correct in the group picker list', async () => {
        await groupingDropDownList.displayGroupPickerDropDownList();
        await expect(groupingDropDownList.verifyGroupByColumnNamesInGroupPickerList()).toEqual(['Drawing', 'System', 'Material', 'Item Type', 'Manufacturer']);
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
        await expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.System)).toEqual(4);
    })

    it('Test 6 - ensure that group headers are correct after grouping', async () => {
        await expect(pricedItemsPage.getAllGroupHeadersGroupedByColumn(PricedItemsGridColumns.System)).toEqual(['', 'Chilled Water (Return)', 'Heating Hot Water (Return)', 'Potable Water, Cold']);
    })

    it('Test 7 - ensure that correct number of rows are displayed for "Chilled Water (Return)" system group', () => {
       pricedItemsPage.expandGroup('Chilled Water (Return)');
       expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(12);
       pricedItemsPage.collapseGroup('Chilled Water (Return)');
    })

    it('Test 8 - ensure that correct number of rows are displayed for "Heating Hot Water (Return)" system group', () => {
        pricedItemsPage.expandGroup('Heating Hot Water (Return)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(9);
        pricedItemsPage.collapseGroup('Heating Hot Water (Return)');
    })

    it('Test 9 - ensure that correct number of rows are displayed for "Potable Water, Cold" system group', () => {
        pricedItemsPage.expandGroup('Potable Water, Cold');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
        pricedItemsPage.collapseGroup('Potable Water, Cold');
    })

    it('Test 10 - ensure that correct number of rows are displayed for "" system group', () => {
        pricedItemsPage.expandGroup('');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
        pricedItemsPage.collapseGroup('');
    })

    it('Test 11 - ensure that column values are correct for "Chilled water (Return)" System group', () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled Water (Return)'))
            .toEqual(['', 'Chilled Water (Return)', '33,665.07','125.886'])
    })

    it('Test 12 - ensure that correct column values are correct for "Heating Hot Water (Return)" System group', () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('Heating Hot Water (Return)')).toEqual(['', 'Heating Hot Water (Return)','115,579.50','232.732'])
    })

    it('Test 13 - ensure that correct column values are correct for "Potable Water, Cold" System group', () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('Potable Water, Cold')).toEqual(['', 'Potable Water, Cold', '349.74', '7.563'])
    })

    it('Test 14 - ensure that correct number of rows are displayed for "" system group', () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('')).toEqual(['', '', '1,311.24', '67.221'])
    })

    // it('Test 11 - ensure that total price summary value is correct for "Chilled water" System group', () => {
    //     pricedItemsPage.expandGroup('Chilled Water (Return)');
    //     pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, 100.00);
    //     expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Chilled Water (Return)')).toEqual(true);
    //     expect(calculateTotalPriceSummary()).toEqual('37,078.15');
    //     pricedItemsPage.collapseGroup('Chilled Water (Return)');
    // })

    // it('Test 12 - ensure that total price summary value is correct for "Heating Hot Water (Return)" System group', ()=>{
    //     pricedItemsPage.expandGroup('Heating Hot Water (Return)');
    //     expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Heating Hot Water (Return)')).toEqual(true);
    //     pricedItemsPage.collapseGroup('Heating Hot Water (Return)');
    // })

    // it('Test 13 - ensure that total price summary value is correct for "Potable Water, Cold" System group', ()=>{
    //     pricedItemsPage.expandGroup('Potable Water, Cold');
    //     expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Potable Water, Cold')).toEqual(true);
    //     pricedItemsPage.collapseGroup('Potable Water, Cold');
    // })

    // it('Test 14 - ensure that total labor summary value is correct for "Chilled water" System group', ()=>{
    //     pricedItemsPage.expandGroup("Chilled Water (Return)");
    //     pricedItemsPage.enterNewValueInGridCell(0,PricedItemsGridColumns.Labor,'3.333')
    //     expect(isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow('Chilled Water (Return)')).toEqual(true);
    //     pricedItemsPage.collapseGroup('Chilled Water (Return)');
    // })
});