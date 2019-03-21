import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { calculateTotalPriceSummary, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow } from "../utils/calculations-helper.util";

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
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Domestic hot water');
        expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.Material)).toEqual(3);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Domestic hot water');
    })

    it('Test 4 - ensure that correct number of rows are displayed under each group - Group 1', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.Material,'Cast Iron (Weld)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Chilled water');
    })

    it('Test 5 - ensure that correct number of rows are displayed under each group - Group 2', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.Material,'Copper (Sweat)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,'Cold water');
    })

    it('Test 6 - ensure that correct number of rows are displayed under each group - Group 3', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Domestic hot water");
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.Material,'Copper (Sweat)');
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(3);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Domestic hot water");
    })   

    it('Test 7 - ensure that total price summary value is correct for "Cold water" System group', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Chilled water");
        expect(pricedItemsPage.getAllColumnValuesForGroupHeaderRow(1)).toEqual(['','','Cast Iron (Weld)','15.00','6.25'])
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(1,1)).toEqual(true);
        expect(calculateTotalPriceSummary()).toEqual(15);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Chilled water");
    })
});