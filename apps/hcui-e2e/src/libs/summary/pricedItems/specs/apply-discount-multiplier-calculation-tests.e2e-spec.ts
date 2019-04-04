import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed, isCorrectDiscountMultiplierDisplayed, isCorrectNetPriceDisplayedOnAllRows, isCorrectTotalPriceDisplayedOnAllRows } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Apply discount multiplier calculation Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierPopUpTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that discount multiplier is applied correctly when multiple rows are selected', () => {
        pricedItemsPage.selectRows(0,1,16,17);
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(9.000);
        pricedItemsPage.clickChangeDiscountMultiplierButton();
        
        pricedItemsPage.getGridCellValuesForColumnRows(PricedItemsGridColumns.DiscountMultiplier,0,1,16,17).then((cellValues)=>{
            expect(cellValues).toEqual([ '9.000', '9.000', '9.000', '9.000']);
        })          
    })

    it('Test 2 - ensure that net price is correct after new discount mutiplier is applied', () => {
        pricedItemsPage.getGridCellValuesForColumnRows(PricedItemsGridColumns.NetPrice,0,1,16,17).then((cellValues)=>{
            expect(cellValues).toEqual([ '18.00', '18.00', '27.00', '18.00' ]);
        })
    })

    it('Test 3 - ensure that net price calculation is correct after new discount mutiplier is applied', () => {
        expect(isCorrectNetPriceDisplayed(0,1,16,17)).toEqual([true,true,true,true]);       
    })

    it('Test 4 - ensure that total price is correct after new discount mutiplier is applied', () => {
        pricedItemsPage.getGridCellValuesForColumnRows(PricedItemsGridColumns.TotalPrice,0,1,16,17).then((cellValues)=>{
            expect(cellValues).toEqual([ '180.00', '180.00', '675.00', '270.00' ]);
        })
    })

    it('Test 5 - ensure that total price calculation is correct after new discount mutiplier is applied', () => {
        expect(isCorrectTotalPriceDisplayed(0,1,16,17)).toEqual([true,true,true,true]);       
    })

    it('Test 6 - ensure that discount multiplier is applied correctly when all rows are selected', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(9.000);
        pricedItemsPage.clickChangeDiscountMultiplierButton();
        pricedItemsPage.getAllCellValuesForColumn(PricedItemsGridColumns.DiscountMultiplier).then((cellValues)=>{
            expect(cellValues).toEqual([
                '9.000', '9.000', '9.000', '9.000', '9.000','9.000', '9.000', '9.000', '9.000', '9.000','9.000', 
                '9.000', '9.000', '9.000', '9.000','9.000', '9.000', '9.000', '9.000', '9.000'
            ]);
        })           
    })

    it('Test 7 - ensure that net price is correct after new discount mutiplier is applied to all rows', () => {
        pricedItemsPage.getAllCellValuesForColumn(PricedItemsGridColumns.NetPrice).then((cellValues)=>{
            expect(cellValues).toEqual(
                ['18.00','18.00','4.50','4.50','27.00','18.00','18.00','18.00','4.50','4.50','27.00','18.00',
                '18.00','18.00','4.50','4.50','27.00','18.00', '18.00', '45.00'
                ]);
        })           
    })

    it('Test 8 - ensure that net price calculation is correct after new discount mutiplier is applied to all rows', () => {
        expect(isCorrectNetPriceDisplayedOnAllRows(20)).toEqual([true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true]);       
    })

    it('Test 9 - ensure that total price is correct after new discount mutiplier is applied to all rows', () => {
        pricedItemsPage.getAllCellValuesForColumn(PricedItemsGridColumns.TotalPrice).then((cellValues)=>{
            expect(cellValues).toEqual(
                ['180.00','180.00','45.00','45.00','540.00','180.00','288.00','198.00','54.00','58.50','675.00','270.00','288.00','198.00','54.00','58.50',
                '675.00','270.00', '270.00', '765.00']);
        })           
    })

    it('Test 10 - ensure that total price calculation is correct after new discount mutiplier is applied to all rows', () => {
        expect(isCorrectTotalPriceDisplayedOnAllRows(20)).toEqual([true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true]);       
    })
})