import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { calculateMaterialTotal, isCorrectMaterialTotalDisplayed } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Material total and apply discount multiplier Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsMaterialTotalApplyDMTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    });

    afterAll(() => {
        deleteAllEstimates();
    });

    it('FAILING !! Test 1 - ensure that correct material total is displayed when itmes are ungrouped', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(2.333);
        pricedItemsPage.changeMultiplierButton.click();
        expect(isCorrectMaterialTotalDisplayed()).toBeTruthy(); // Expected false to be truthy.
    })

    it('Test 2 - ensure that material total is calculated correctly when itmes are ungrouped', () => {
        expect(calculateMaterialTotal()).toEqual('1371.84');
    })
})