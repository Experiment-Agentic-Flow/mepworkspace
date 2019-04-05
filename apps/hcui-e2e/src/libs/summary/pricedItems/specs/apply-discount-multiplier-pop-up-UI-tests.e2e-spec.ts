import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed } from "../utils/calculations-helper.util";

const dateFormat = require('dateformat');

describe('Priced Items - Apply discount multiplier pop up UI Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsApplyDiscountMultiplierPopUpTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that a dialogue is displayed when clicked on Apply Discount Multiplier button', () => {
        pricedItemsPage.selectRows(PricedItemsGridColumns.System,3);
        pricedItemsPage.applyDiscountMultiplierButton.click();
        expect(pricedItemsPage.changeDiscountMultiplierPopUp.isDisplayed()).toBeTruthy();
        pricedItemsPage.cancelChangesToDiscountMultiplier();        
    })

    it('Test 2 - ensure that title of pop up dialogue is correct', () => {
        pricedItemsPage.applyDiscountMultiplierButton.click();
        expect(pricedItemsPage.isTitleOfDiscountMultiplierPopUpCorrect()).toBeTruthy();
        pricedItemsPage.cancelChangesToDiscountMultiplier();        
    })

    it('Test 3 - ensure that default value of discount multiplier is 1.0', () => {
        pricedItemsPage.applyDiscountMultiplierButton.click();
        expect(pricedItemsPage.getTextDisplayedInDiscountMultiplierInputBox()).toEqual('1.000');  
    })

    it('Test 4 - ensure that correct error message is displayed when discount multiplier is set to blank', () => {
        pricedItemsPage.clearDiscountMultiplierInputBoxUsingBackspace();
        expect(pricedItemsPage.isCorrectValidationErrorMessageDisplayed('Discount multiplier must be a number between 0.001 and 99.999')).toBeTruthy();  
        pricedItemsPage.cancelChangesToDiscountMultiplier(); 
    })

    it('Test 5 - ensure that correct error message is displayed when discount multiplier is set to out of range value - Above maximum', () => {
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(100.00);
        expect(pricedItemsPage.isCorrectValidationErrorMessageDisplayed('Discount multiplier must be a number between 0.001 and 99.999')).toBeTruthy();  
        pricedItemsPage.cancelChangesToDiscountMultiplier(); 
    })

    it('Test 6 - ensure that correct error message is displayed when discount multiplier is set to out of range value - Below minimum', () => {
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(0.000);
        expect(pricedItemsPage.isCorrectValidationErrorMessageDisplayed('Discount multiplier must be a number between 0.001 and 99.999')).toBeTruthy();  
        pricedItemsPage.cancelChangesToDiscountMultiplier(); 
    })

    it('Test 7 - ensure that correct error message is displayed when alphabets are entered in discount multiplier', () => {
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier('abc');
        expect(pricedItemsPage.isCorrectValidationErrorMessageDisplayed('Discount multiplier must be a number between 0.001 and 99.999')).toBeTruthy();  
        pricedItemsPage.cancelChangesToDiscountMultiplier(); 
    })

    it('Test 8 - ensure that change multiplier does not do anything when there is validation error', () => {
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier('abc');
        pricedItemsPage.clickChangeDiscountMultiplierButton();  
        expect(pricedItemsPage.changeDiscountMultiplierPopUp.isDisplayed()).toBeTruthy();
    })
})