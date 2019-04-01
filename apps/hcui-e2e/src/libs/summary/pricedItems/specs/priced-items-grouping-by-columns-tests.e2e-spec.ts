import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { calculateTotalPriceSummary, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow, isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow, calculateTotalLaborSummary } from "../utils/calculations-helper.util";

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
    })  
    
    it('Test 2 - ensure that column header can be dragged and dropped ', ()=>{ 
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);       
        pricedItemsPage.getColumnHeadersInGrid().then((headerText)=>{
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
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Chilled water");
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(6);
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,"Chilled water");
    })

    it('Test 6 - ensure that correct number of rows are displayed for "Cold water" system group', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Cold water");
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(3);
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,"Cold water");
    })

    it('Test 7 - ensure that correct number of rows are displayed for "Domestic hot water" system group', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Domestic hot water");
        expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(9);
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,"Domestic hot water");
    })

    it('Test 8 - ensure that correct column values are correct for "Chilled water" System group', ()=>{
        expect(pricedItemsPage.getAllColumnValuesForGroupHeaderRow(PricedItemsGridColumns.System,'Chilled water')).toEqual(['','Chilled water','50.00','34.000'])
    })

    it('Test 9 - ensure that correct column values are correct for "Cold water" System group', ()=>{
        expect(pricedItemsPage.getAllColumnValuesForGroupHeaderRow(PricedItemsGridColumns.System,'Cold water')).toEqual(['','Cold water','210.00','35.000'])
    })

    it('Test 10 - ensure that correct column values are correct for "Domestic hot water" System group', ()=>{
        expect(pricedItemsPage.getAllColumnValuesForGroupHeaderRow(PricedItemsGridColumns.System,'Domestic hot water')).toEqual(['','Domestic hot water','164.20','116.000'])
    })

    it('Test 11 - ensure that total price summary value is correct for "Chilled water" System group', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Chilled water");
        pricedItemsPage.enterNewValueInGridCell(0,PricedItemsGridColumns.NetPrice,100.00);
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(PricedItemsGridColumns.System,"Chilled water")).toEqual(true);
        expect(calculateTotalPriceSummary()).toEqual('1040.00');
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,"Chilled water");
    })

    it('Test 12 - ensure that total price summary value is correct for "Cold water" System group', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Cold water");
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(PricedItemsGridColumns.System,"Cold water")).toEqual(true);
        expect(calculateTotalPriceSummary()).toEqual('210.00');
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,"Cold water");
    })

    it('Test 13 - ensure that total price summary value is correct for "Domestic hot water" System group', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Domestic hot water");
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(PricedItemsGridColumns.System,"Domestic hot water")).toEqual(true);
        expect(calculateTotalPriceSummary()).toEqual('164.20');
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,"Domestic hot water");
    })

    it('Test 14 - ensure that total labor summary value is correct for "Chilled water" System group', ()=>{
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Chilled water");
        pricedItemsPage.enterNewValueInGridCell(0,PricedItemsGridColumns.Labor,'3.333')
        expect(isCorrectTotalLaborSummaryDisplayedForGroupHeaderRow(PricedItemsGridColumns.System,"Chilled water")).toEqual(true);
        expect(calculateTotalLaborSummary()).toEqual(62.330);
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,"Chilled water");
    })
});