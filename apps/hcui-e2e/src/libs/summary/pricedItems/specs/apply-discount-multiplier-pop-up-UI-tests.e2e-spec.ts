import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { protractor } from "protractor/built/ptor";

describe('Priced Items - Apply discount multiplier pop up UI Tests', () => {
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

    it('Test 1 - ensure that a dialogue is displayed when clicked on Apply Discount Multiplier button', () => {
        pricedItemsPage.selectRows(3);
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
})