import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed } from "../utils/calculations-helper.util";

const dateFormat = require('dateformat');

describe('Priced Items - Apply discount multiplier button Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsApplyDiscountMultiplierButtonTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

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
        pricedItemsPage.selectRows(PricedItemsGridColumns.System,0);
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeTruthy();
    })

    it('Test 3 - ensure that apply discount multiplier button text is correct when a row is selected', () => {
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 1 item(s)');
    })

    it('Test 4 - ensure that apply discount multiplier button is not displayed when no row is selected', () => {
        pricedItemsPage.unselectRows(0);
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 5 - ensure that apply discount multiplier button text is correct when all rows are selected', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 18 item(s)');
    })

    it('Test 6 - ensure that apply discount multiplier button text is correct when a row is unselected', () => {
        pricedItemsPage.unselectRows(3);
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual('Apply discount multiplier to 17 item(s)');
    })

    it('Test 7 - ensure that apply discount multiplier button is not displayed when all rows are unselected', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.unselectAllRows();
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })

    it('Test 8 - ensure that apply discount multiplier button text is correct when all rows are selected and items are grouped', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 18 item(s)");
    })

    it('Test 9 - ensure that apply discount multiplier button text is correct when all rows are selected and items are grouped and some rows are unselected', () => {
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System,"Chilled water");
        pricedItemsPage.unselectRows(0,1,2,3,4,5)
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 12 item(s)");
    })

    it('Test 10 - ensure that apply discount multiplier button text is correct when all rows are selected and items are ungrouped', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.dragAndDropGroupedByColumnToHeaderRow(PricedItemsGridColumns.System);
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 18 item(s)");
        pricedItemsPage.unselectAllRows();
    })

    it('Test 11 - ensure that apply discount multiplier button text is correct when items are grouped and all rows are selected', () => {
        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 18 item(s)");
    })

    it('Test 12 - ensure that apply discount multiplier is not displayed when none of the rows are selected when groups are grouped', () => {
        pricedItemsPage.unselectAllRows();
        expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })
})