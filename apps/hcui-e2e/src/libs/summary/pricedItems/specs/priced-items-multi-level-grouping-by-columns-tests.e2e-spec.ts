import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { calculateTotalPriceSummary, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow, isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow, calculateTotalLaborSummary } from "../utils/calculations-helper.util";
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from "../../../common/utils/browser-wait-helper.util";

const dateFormat = require('dateformat');

describe('Priced Items - Multi-level grouping extension Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsMultiLevelGroupingExtensionTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.Material);
    })

    afterAll(()=>{
        deleteAllEstimates();
    })

    it('Test 1 - ensure that correct number of group header rows for System group are displayed after grouping', ()=>{
        expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.System)).toEqual(3);
    })

    it('Test 2 - ensure that correct number of group header rows for Material group are displayed after grouping', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Domestic hot water');
        expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.Material)).toEqual(3);
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Domestic hot water');
    })

    it('Test 4 - ensure that correct number of rows are displayed under each group - Group 1', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Cast Iron (Weld)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(6);
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Chilled water');
    })

    it('Test 5 - ensure that correct number of rows are displayed under each group - Group 2', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Copper (Sweat)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(3);
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Cold water');
    })

    it('Test 6 - ensure that correct number of rows are displayed under each group - Group 3', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Domestic hot water");
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Copper (Sweat)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(9);
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,"Domestic hot water");
    })   

    it('Test 7 - ensure that total price summary value is correct for "Chilled water - Cast Iron" System group', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Chilled water");
        expect(pricedItemsPage.getAllColumnValuesForGroupHeaderRow(PricedItemsGridColumns.Material,"Cast Iron (Weld)")).toEqual(['','','Cast Iron (Weld)','50.00','34.000'])
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(PricedItemsGridColumns.Material,"Cast Iron (Weld)",1)).toEqual(true);
        expect(calculateTotalPriceSummary()).toEqual('50.00');
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,"Chilled water");
    })

    it('Test 8 - ensure that total labor summary value is correct for "Chilled water - Cast Iron" System group', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Cast Iron (Weld)'); 
        expect(isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow(PricedItemsGridColumns.Material,'Cast Iron (Weld)',1)).toEqual(true);
        expect(calculateTotalLaborSummary()).toEqual(34);
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Chilled water');
    })

});