import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed, isCorrectDiscountMultiplierDisplayed, isCorrectNetPriceDisplayedOnAllRows, isCorrectTotalPriceDisplayedOnAllRows, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow } from "../utils/calculations-helper.util";
import { browser } from "protractor";

const dateFormat = require('dateformat');

describe('Priced Items - Apply discount multiplier calculation Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsApplyDiscountMultiplierPopUpTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Domestic hot water');
        pricedItemsPage.selectRows(PricedItemsGridColumns.System, 0,1,6,7,9,10);   
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(9.0);
        pricedItemsPage.clickChangeDiscountMultiplierButton();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that discount multiplier is applied correctly when multiple grouped rows are selected', () => {
        pricedItemsPage.getGridCellValuesForColumnRows(PricedItemsGridColumns.DiscountMultiplier,0,1,6,7,9,10).then((cellValues)=>{
            expect(cellValues).toEqual([ '9.000', '9.000', '9.000', '9.000', '9.000', '9.000']);
        }) 
    })

    it('Test 2 - ensure that net price is correct after new discount mutiplier is applied to multiple grouped rows', () => {
        pricedItemsPage.getGridCellValuesForColumnRows(PricedItemsGridColumns.NetPrice,0,1,6,7,9,10).then((cellValues)=>{
            expect(cellValues).toEqual([ '18.00', '4.50', '27.00', '27.00','18.00', '4.50' ]);
        })
    })

    it('Test 3 - ensure that net price calculation is correct after new discount mutiplier is applied to multiple grouped rows', () => {
        expect(isCorrectNetPriceDisplayed(0,1,6,7,9,10)).toEqual([true,true,true,true,true,true]);       
    })

    it('Test 4 - ensure that total price is correct after new discount mutiplier is applied', () => {
        pricedItemsPage.getGridCellValuesForColumnRows(PricedItemsGridColumns.TotalPrice,0,1,6,7,9,10).then((cellValues)=>{
            expect(cellValues).toEqual([ '180.00', '45.00', '540.00', '675.00','180.00', '45.00' ]);
        })
    })

    it('Test 5 - ensure that total price calculation is correct after new discount mutiplier is applied to multiple grouped rows', () => {
        expect(isCorrectTotalPriceDisplayed(0,1,6,7,9,10)).toEqual([true,true,true,true,true,true]);       
    })

    it('Test 6 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 1', () => {
        pricedItemsPage.getAllColumnValuesForGroupHeaderRow(PricedItemsGridColumns.System,'Chilled water').then((summaryValues)=>{
            expect(summaryValues[2]).toEqual('260.00');
        })       
    })  
    
    it('Test 7 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 2', () => {
        pricedItemsPage.getAllColumnValuesForGroupHeaderRow(PricedItemsGridColumns.System,'Cold water').then((summaryValues)=>{
            expect(summaryValues[2]).toEqual('1290.00');
        }) 
    })

    it('Test 8 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 3', () => {
        pricedItemsPage.getAllColumnValuesForGroupHeaderRow(PricedItemsGridColumns.System,'Domestic hot water').then((summaryValues)=>{
            expect(summaryValues[2]).toEqual('368.20');
        })
    })

    it('Test 9 - ensure that group total calculation is correct when discount multiplier is applied to multiple grouped rows - group 1', () => {
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Domestic hot water');
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(PricedItemsGridColumns.System,'Chilled water')).toBeTruthy();
    })  
    
    it('Test 10 - ensure that group total calculation is correct when discount multiplier is applied to multiple grouped rows - group 2', () => {
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Cold water');
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(PricedItemsGridColumns.System,'Cold water')).toBeTruthy();
    })

    it('Test 11 - ensure that group total calculation is correct when discount multiplier is applied to multiple grouped rows - group 3', () => {
        pricedItemsPage.collapseGroup(PricedItemsGridColumns.System,'Cold water');        
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Domestic hot water');
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow(PricedItemsGridColumns.System,'Domestic hot water')).toBeTruthy();
    })
})