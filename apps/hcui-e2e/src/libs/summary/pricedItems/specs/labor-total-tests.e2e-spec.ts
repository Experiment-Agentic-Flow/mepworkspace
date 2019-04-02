import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed, calculateLaborTotal, isCorrectLaborTotalDisplayed } from "../utils/calculations-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";

const dateFormat = require('dateformat');

describe('Priced Items - Labor total Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = 'pricedItemsLaborTotalTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        //createNewEstimates(estimateName);
        estimatesPage.clickOnEstimate(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    /*afterAll(() => {
        deleteAllEstimates();
    })*/

    it('Test 1 - ensure that labor total is calculated correctly when itmes are ungrouped', () => {
        expect(calculateLaborTotal()).toEqual('185.000');
    })

    it('Test 2 - ensure that displayed labor total is correct when itmes are ungrouped', () => {
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy();
    })

    it('Test 3 - ensure that displayed labor total calculation is correct when labor value is changes when itmes are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '99.999');
        expect(calculateLaborTotal()).toEqual('1174.990');
    })

    it('Test 4 - ensure that displayed labor total is correct when labor value is changed when itmes are ungrouped', () => {
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy();
    })

    it('Test 5 - ensure that labor total is calculated correctly when labor value is changed for multiple items when grouped',() => {
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Chilled water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Cold water');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,'Domestic hot water');
        pricedItemsPage.enterNewValueInGridCell(5,PricedItemsGridColumns.Labor,99.999);
        pricedItemsPage.enterNewValueInGridCell(8,PricedItemsGridColumns.Labor,99.999);
        pricedItemsPage.enterNewValueInGridCell(17,PricedItemsGridColumns.Labor,99.999);
        expect(calculateLaborTotal()).toEqual('6440.937');        
    })

    it('Test 6 - ensure that displayed labor total is correct when labor value is changed for multiple items when grouped',() => {
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy();        
    })

    it('Test 7 - ensure that labor total calculation is correct when labor value is changed for multiple items when multi-grouped',() => {
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.Material);     
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Cast Iron (Weld)');  
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Copper (Sweat)');
        pricedItemsPage.expandGroup(PricedItemsGridColumns.Material,'Copper (Sweat)');
        pricedItemsPage.enterNewValueInGridCell(0,PricedItemsGridColumns.Labor,23.333);
        pricedItemsPage.enterNewValueInGridCell(6,PricedItemsGridColumns.Labor,0);
        expect(calculateLaborTotal()).toEqual('6659.267');
    })

    it('Test 8 - ensure that displayed labor total is correct when labor value is changed for multiple items when multi-grouped',() => {
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy(); 
    })

    it('Test 9 - ensure that displayed labor total is correct when items are ungrouped',() => {
        pricedItemsPage.dragAndDropGroupedByColumnToHeaderRow(PricedItemsGridColumns.Material);
        pricedItemsPage.dragAndDropGroupedByColumnToHeaderRow(PricedItemsGridColumns.System);
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy(); 
    })
})