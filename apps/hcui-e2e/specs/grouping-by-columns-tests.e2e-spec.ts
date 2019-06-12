import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { calculateTotalPriceSummary, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow, isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow, calculateTotalLaborSummary } from "../../../common_e2e_files/utils/calculations-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { getNumberOfRowsWithTextUsingData } from "../../../common_e2e_files/utils/assertions-using-data.util";
import { calculateTotalPriceForRows } from "../../../common_e2e_files/utils/total-price-calculations-using-data-helper.util";
import { calculateTotalPriceSummaryUsingData } from "../../../common_e2e_files/utils/total-price-summary-calculations-using-data-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";

describe('Priced Items - Grouping extension Tests', () => {
    const estimateName = generateUniqueName('PricedItemsGroupingExtensionTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();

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
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that correct message is displayed', () => {
        expect(pricedItemsPage.getTextInHeaderPanel()).toEqual("Drag a column header here to group by that column");
    })

    it('Test 2 - ensure that column header can be dragged and dropped ', () => {
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.getColumnHeadersInGrid().then((headerText) => {
            expect(headerText).toEqual([' ',
                '',
                'Material',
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
    })

    it('Test 3 - ensure that correct number of group header rows are displayed after grouping', () => {
        expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.System)).toEqual(3);
    })

    it('Test 4 - ensure that group headers are correct after grouping', () => {
        expect(pricedItemsPage.getAllGroupHeadersGroupedByColumn(PricedItemsGridColumns.System)).toEqual(['Chilled Water (Return)', 'Heating Hot Water (Return)', 'Potable Water, Cold']);
    })

    it('Test 5 - ensure that correct number of rows are displayed for "Chilled water" system group', () => {
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(getNumberOfRowsWithTextUsingData('Chilled Water (Return)'));
        pricedItemsPage.collapseGroup('Chilled Water (Return)');
    })

    it('Test 6 - ensure that correct number of rows are displayed for "Heating Hot Water (Return)" system group', () => {
        pricedItemsPage.expandGroup('Heating Hot Water (Return)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(getNumberOfRowsWithTextUsingData('Heating Hot Water (Return)'));
        pricedItemsPage.collapseGroup('Heating Hot Water (Return)');
    })

    it('Test 7 - ensure that correct number of rows are displayed for "Potable Water, Cold" system group', () => {
        pricedItemsPage.expandGroup('Potable Water, Cold');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(getNumberOfRowsWithTextUsingData('Potable Water, Cold'));
        pricedItemsPage.collapseGroup('Potable Water, Cold');
    })

    it('Test 8 - ensure that correct column values are correct for "Chilled water" System group', () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled Water (Return)'))
            .toEqual(['', 'Chilled Water (Return)', '' + calculateTotalPriceSummaryUsingData(PricedItemsGridColumns.System, 'Chilled Water (Return)'), '160.828'])
    })

    it('Test 9 - ensure that correct column values are correct for "Heating Hot Water (Return)" System group', () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('Heating Hot Water (Return)')).toEqual(['', 'Heating Hot Water (Return)', '' + calculateTotalPriceSummaryUsingData(PricedItemsGridColumns.System, 'Heating Hot Water (Return)'), '264.862'])
    })

    it('Test 10 - ensure that correct column values are correct for "Potable Water, Cold" System group', () => {
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('Potable Water, Cold')).toEqual(
            ['', 'Potable Water, Cold', '' + calculateTotalPriceSummaryUsingData(PricedItemsGridColumns.System, 'Potable Water, Cold'), '7.560']
        )
    })

    // it('Test 11 - ensure that total price summary value is correct for "Chilled water" System group', ()=>{
    //     pricedItemsPage.expandGroup('Chilled Water (Return)');
    //     pricedItemsPage.enterNewValueInGridCell(0,PricedItemsGridColumns.NetPrice,100.00);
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