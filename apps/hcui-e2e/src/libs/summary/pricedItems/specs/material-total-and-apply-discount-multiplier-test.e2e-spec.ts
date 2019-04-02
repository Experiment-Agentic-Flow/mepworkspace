import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed, calculateLaborTotal, isCorrectLaborTotalDisplayed, calculateMaterialTotal, isCorrectMaterialTotalDisplayed, recalculateTotalPrice } from "../utils/calculations-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { browser } from "protractor";

const dateFormat = require('dateformat');

describe('Priced Items - Material total and apply discount multiplier Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    const estimateName = 'pricedItemsMaterialTotalApplyDMTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that corerct material total is displayed when itmes are ungrouped', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(2.333);
        pricedItemsPage.changeMultiplierButton.click();
        expect(isCorrectMaterialTotalDisplayed()).toBeTruthy();
    })

    it('Test 2 - ensure that material total is calculated correctly when itmes are ungrouped', () => {
        expect(calculateMaterialTotal()).toEqual('1103.54');
    })
})