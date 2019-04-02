import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed, calculateLaborTotal, isCorrectLaborTotalDisplayed, calculateMaterialTotal, isCorrectMaterialTotalDisplayed, recalculateTotalPrice } from "../utils/calculations-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { browser } from "protractor";

const dateFormat = require('dateformat');

describe('Priced Items - Material total Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = 'pricedItemsMaterialTotalTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        //createNewEstimates(estimateName);
        estimatesPage.clickOnEstimate(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    /*afterAll(() => {
        deleteAllEstimates();
    })*/

    it('Test 1 - ensure that material total is calculated correctly when itmes are ungrouped - default value', () => {
        expect(calculateMaterialTotal()).toEqual('424.20');
    })

    it('Test 2 - ensure that displayed material total is correct when itmes are ungrouped - default value', () => {
        expect(isCorrectMaterialTotalDisplayed()).toBeTruthy();
    })

    it('Test 3 - ensure that displayed material total calculation is correct when net price is changed when items are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '99.99');
        expect(calculateMaterialTotal()).toEqual('1408.10');
    })

    it('Test 4 - ensure that displayed material total is correct when net price is changed when itmes are ungrouped', () => {
        expect(isCorrectMaterialTotalDisplayed()).toBeTruthy();
    })

    it('Test 5 - ensure that material total is calculated correctly when material value is changed for multiple items when grouped',() => {
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Domestic hot water');
        pricedItemsPage.enterNewValueInGridCell(5,PricedItemsGridColumns.NetPrice,99.99);
        pricedItemsPage.enterNewValueInGridCell(8,PricedItemsGridColumns.NetPrice,99.99);
        pricedItemsPage.enterNewValueInGridCell(17,PricedItemsGridColumns.NetPrice,99.99);
        expect(calculateMaterialTotal()).toEqual('6596.07');        
    })

    it('Test 6 - ensure that displayed material total is correct when material value is changed for multiple items when grouped',() => {
        expect(isCorrectMaterialTotalDisplayed()).toBeTruthy();        
    })

    it('Test 7 - ensure that material total calculation is correct when net price is changed for multiple items when multi-grouped',() => {
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.Material);     
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Cast Iron (Weld)');  
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Copper (Sweat)');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Copper (Sweat)',1);
        pricedItemsPage.enterNewValueInGridCell(6,PricedItemsGridColumns.NetPrice,99999.00);
        pricedItemsPage.enterNewValueInGridCell(0,PricedItemsGridColumns.NetPrice,23.33);
        browser.sleep(5000)
        expect(calculateMaterialTotal()).toEqual('2006739.37');
    })

    it('Test 8 - ensure that displayed material total is correct when net price is changed for multiple items when multi-grouped',() => {
        expect(isCorrectMaterialTotalDisplayed()).toBeTruthy(); 
    })

    it('Test 9 - ensure that displayed Material total is correct when items are ungrouped',() => {
        pricedItemsPage.dragAndDropGroupedByColumnToHeaderRow(PricedItemsGridColumns.Material);
        pricedItemsPage.dragAndDropGroupedByColumnToHeaderRow(PricedItemsGridColumns.System);
        expect(isCorrectMaterialTotalDisplayed()).toBeTruthy(); 
    })

    it('Test 10 - ensure that displayed material total calculation is correct when discount multiplier is changed when items are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '99.999');
        expect(calculateMaterialTotal()).toEqual('2007739.45');
    })

    it('Test 11 - ensure that correct material total is displayed when discount multiplier is changed when items are ungrouped', () => {
        expect(isCorrectMaterialTotalDisplayed()).toBeTruthy(); 
    })

    it('Test 12 - ensure that material total is calculated correctly when discount multiplier is changed for multiple items when grouped',() => {
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Domestic hot water');
        pricedItemsPage.enterNewValueInGridCell(3,PricedItemsGridColumns.DiscountMultiplier,99.99);
        pricedItemsPage.enterNewValueInGridCell(7,PricedItemsGridColumns.DiscountMultiplier,99.99);
        pricedItemsPage.enterNewValueInGridCell(10,PricedItemsGridColumns.DiscountMultiplier,99.99);
        expect(calculateMaterialTotal()).toEqual('2016302.08');        
    })

    it('Test 13 - ensure that displayed material total is correct when discount multiplier is changed for multiple items when grouped',() => {
        expect(isCorrectMaterialTotalDisplayed()).toBeTruthy();        
    })
})