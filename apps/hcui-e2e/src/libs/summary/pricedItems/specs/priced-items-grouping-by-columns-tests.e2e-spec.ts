import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { calculateTotalPriceSummary, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow } from "../utils/calculations-helper.util";

const dateFormat = require('dateformat');

describe('Priced Items - Grouping extension Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsGroupingExtensionTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(()=>{
        deleteAllEstimates();
    })

    it('Test 1 - ensure that correct message is displayed', ()=>{
        expect(pricedItemsPage.getTextInHeaderPanel()).toEqual("Drag a column header here to group by that column");
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
    })  
    
    it('Test 2 - ensure that column header can be dragged and dropped ', ()=>{        
        pricedItemsPage.getColumnHeadersInPricedItemsGrid().then((headerText)=>{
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
    
    it('Test 3 - ensure that correct number of group header rows are displayed after grouping', ()=>{
        expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.System)).toEqual(3);
    })

    it('Test 4 - ensure that group headers are correct after grouping', ()=>{
        expect(pricedItemsPage.getAllGroupHeadersGroupedByColumn(PricedItemsGridColumns.System)).toEqual(['Chilled water','Cold water','Domestic hot water']);
    })

    it('Test 5 - ensure that correct number of rows are displayed for "Chilled water" system group', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Chilled water");
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Chilled water");
    })

    it('Test 6 - ensure that correct number of rows are displayed for "Cold water" system group', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Cold water");
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Cold water");
    })

    it('Test 7 - ensure that correct number of rows are displayed for "Domestic hot water" system group', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Domestic hot water");
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(3);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Domestic hot water");
    })

    it('Test 8 - ensure that correct column values are correct for "Chilled water" System group', ()=>{
        expect(pricedItemsPage.getAllColumnValuesForGroupHeaderRow(0)).toEqual(['','Chilled water','15.00','6.25'])
    })

    it('Test 9 - ensure that correct column values are correct for "Cold water" System group', ()=>{
        expect(pricedItemsPage.getAllColumnValuesForGroupHeaderRow(1)).toEqual(['','Cold water','60.00','2.50'])
    })

    it('Test 10 - ensure that correct column values are correct for "Domestic hot water" System group', ()=>{
        expect(pricedItemsPage.getAllColumnValuesForGroupHeaderRow(2)).toEqual(['','Domestic hot water','41.00','22.50'])
    })

    it('Test 11 - ensure that total price summary value is correct for "Chilled water" System group', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Chilled water");
        pricedItemsPage.enterNewValueInGridCell(0,PricedItemsGridColumns.NetPrice,100.00);
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(0)).toEqual(true);
        expect(calculateTotalPriceSummary()).toEqual(1005);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Chilled water");
    })

    it('Test 12 - ensure that total price summary value is correct for "Cold water" System group', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Cold water");
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(1)).toEqual(true);
        expect(calculateTotalPriceSummary()).toEqual(60);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Cold water");
    })

    it('Test 13 - ensure that total price summary value is correct for "Domestic hot water" System group', ()=>{
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Domestic hot water");
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(2)).toEqual(true);
        expect(calculateTotalPriceSummary()).toEqual(41);
        pricedItemsPage.clickGroupHeaderRowGroupedByWithText(PricedItemsGridColumns.System,"Domestic hot water");
    })
});