import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { calculateLaborTotal, isCorrectLaborTotalDisplayed } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Labor total Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    const estimateName = generateUniqueName('pricedItemsLaborTotalTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that labor total is calculated correctly when itmes are ungrouped', () => {
        expect(calculateLaborTotal()).toEqual('234.000');
    })

    it('Test 2 - ensure that displayed labor total is correct when itmes are ungrouped', () => {
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy();
    })

    it('Test 3 - ensure that displayed labor total calculation is correct when labor value is changed when itmes are ungrouped', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '99.999');
        expect(calculateLaborTotal()).toEqual('1223.990');
    })

    it('Test 4 - ensure that displayed labor total is correct when labor value is changed when itmes are ungrouped', () => {
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy();
    })

    it('Test 5 - ensure that labor total is calculated correctly when labor value is changed for multiple items when grouped', () => {
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.expandGroup('Chilled water');
        pricedItemsPage.expandGroup('Cold water');
        pricedItemsPage.expandGroup('Domestic hot water');
        pricedItemsPage.enterNewValueInGridCell(5, PricedItemsGridColumns.Labor, 99.999);
        pricedItemsPage.enterNewValueInGridCell(8, PricedItemsGridColumns.Labor, 99.999);
        pricedItemsPage.enterNewValueInGridCell(17, PricedItemsGridColumns.Labor, 99.999);
        expect(calculateLaborTotal()).toEqual('6588.936');
    })

    it('Test 6 - ensure that displayed labor total is correct when labor value is changed for multiple items when grouped', () => {
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy();
    })

    it('Test 7 - ensure that labor total calculation is correct when labor value is changed for multiple items when multi-grouped', () => {
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.Material);
        pricedItemsPage.expandGroup('Chilled water,Cast Iron (Weld)');
        pricedItemsPage.expandGroup('Cold water,Copper (Sweat)');
        pricedItemsPage.expandGroup('Domestic hot water,Copper (Sweat)');
        pricedItemsPage.expandGroup('Cold water,Steel');
        
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, 23.333);
        pricedItemsPage.enterNewValueInGridCell(5, PricedItemsGridColumns.Labor, 0);
        expect(calculateLaborTotal()).toEqual('5517.279'); 
    })

    it('Test 8 - ensure that displayed labor total is correct when labor value is changed for multiple items when multi-grouped', () => {
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy(); 
    })

    it('Test 9 - ensure that displayed labor total is correct when items are ungrouped', () => {
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.Material);
        pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
        expect(isCorrectLaborTotalDisplayed()).toBeTruthy();
    })
})