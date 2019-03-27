import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed } from "../utils/calculations-helper.util";

const dateFormat = require('dateformat');

describe('Priced Items - Apply discount multiplier Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsApplyDiscountMultiplierTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that apply discount multiplier button is not displayed by default', () => {
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 2 - ensure that apply discount multiplier button is displayed when a row is selected', () => {
        pricedItemsPage.selectRow(0);
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeTruthy();
    })

    it('Test 3 - ensure that apply discount multiplier button text is correct when a row is selected', () => {
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 1 items');
    })

    it('Test 4 - ensure that apply discount multiplier button is not displayed when no row is selected', () => {
        pricedItemsPage.selectRow(0);
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 5 - ensure that apply discount multiplier button text is correct when all rows are selected', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 6 items');
    })

    it('Test 6 - ensure that apply discount multiplier button text is correct when a row is unselected', () => {
        pricedItemsPage.selectRow(3);
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 5 items');
    })

    it('Test 7 - ensure that apply discount multiplier button is not displayed when all rows are unselected', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })
})