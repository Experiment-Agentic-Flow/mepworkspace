import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { calculateTotalPriceSummary, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow, isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow, calculateTotalLaborSummary } from "../../../common_e2e_files/utils/calculations-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";

describe('Priced Items - Multi-level grouping extension Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsMultiLevelGroupingExtensionTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.Material);
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that correct number of group header rows for System group are displayed after grouping', () => {
        expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.System)).toEqual(3);
    })

    it('Test 2 - ensure that correct number of group header rows for Material group are displayed after grouping', () => {
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        pricedItemsPage.expandGroup('Heating Hot Water (Return)');
        pricedItemsPage.expandGroup('Potable Water, Cold');

        expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.Material)).toEqual(11);

        pricedItemsPage.collapseGroup('Chilled Water (Return)');
        pricedItemsPage.collapseGroup('Heating Hot Water (Return)');
        pricedItemsPage.collapseGroup('Potable Water, Cold');
    })

    it('Test 3 - ensure that correct number of rows are displayed under each group - Group 1', () => {
        pricedItemsPage.expandGroup('Chilled Water (Return)');
        pricedItemsPage.expandGroup('Chilled water,Cast Iron (Weld)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(6);
        pricedItemsPage.collapseGroup('Chilled water');
    })

    it('Test 4 - ensure that correct number of rows are displayed under each group - Group 2', () => {
        pricedItemsPage.expandGroup('Cold water');
        pricedItemsPage.expandGroup('Cold water,Copper (Sweat)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(3);
        pricedItemsPage.collapseGroup('Cold water');
    })

    it('Test 5 - ensure that correct number of rows are displayed under each group - Group 3', () => {
        pricedItemsPage.expandGroup('Domestic hot water');
        pricedItemsPage.expandGroup('Domestic hot water,Copper (Sweat)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(10);
        pricedItemsPage.collapseGroup('Domestic hot water');
    })

    it('Test 6 - ensure that total price summary value is correct for "Chilled water - Cast Iron" System group', () => {
        pricedItemsPage.expandGroup('Chilled water');
        expect(pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled water,Cast Iron (Weld)')).toEqual(
            ['', '', 'Cast Iron (Weld)', '50.00', '34.000']
        );
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Chilled water,Cast Iron (Weld)')).toEqual(true); // Expected false to equal true
        expect(calculateTotalPriceSummary()).toEqual('50.00');
        pricedItemsPage.collapseGroup('Chilled water');
    })

    it('Test 7 - ensure that total labor summary value is correct for "Chilled water - Cast Iron" System group', () => {
        pricedItemsPage.expandGroup('Chilled water');
        pricedItemsPage.expandGroup('Chilled water,Cast Iron (Weld)');

        expect(isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow('Chilled water,Cast Iron (Weld)')).toEqual(true); // Expected false to equal true
        expect(calculateTotalLaborSummary()).toEqual(34);
    })

});