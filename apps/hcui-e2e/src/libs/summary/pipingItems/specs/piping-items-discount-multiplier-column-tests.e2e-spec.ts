import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PipingItemsPage } from "../pages/piping-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";

const dateFormat = require('dateformat');

describe('Piping Items - Discount Multiplier Tests', () => {
    const pipingItemsPage = new PipingItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PipingItemsDiscountMultiplierColumnTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(()=>{
        deleteAllEstimates();
    })    

    it('Test 1 - ensure that "Discount Multiplier" grid cell is editable', ()=>{
        pipingItemsPage.isGridCellEditable(0,"discount-multiplier-value").then((gridCellIsEditable)=>{
            expect(gridCellIsEditable).toBe(true);
        })
    })    

    it('Test 2 - ensure that new value can be entered for "Discount Multiplier"', ()=>{
        pipingItemsPage.enterNewValueInGrdiCell(0,"discount-multiplier-value",'9.99');
        pipingItemsPage.clickOutsideOfGrdiCell();
        pipingItemsPage.getRequiredCellValue(0,"discount-multiplier-value").then((discountMultiplier)=>{
            expect(discountMultiplier).toEqual('9.99');
        })
    })    

    it('Test 3 - ensure that "Discount Multiplier" grid cell throws an error when a value greater than 9.99 is entered', ()=>{
        pipingItemsPage.enterNewValueInGrdiCell(0,"discount-multiplier-value",'10');
        pipingItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage)=>{
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 4 - ensure that error message text is correct when "Discount Multiplier" grid cell is blanked out ', () => {
        pipingItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Discount multiplier must be a number between 0.01 and 9.99');
        })
    })     

    it('Test 5 - ensure that "Discount Multiplier" grid cell displays cancel changes icon on error', ()=>{
        pipingItemsPage.isCancelChangesIconDisplayed().then((cancelChangesIcon)=>{
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 6 - ensure that "Discount Multiplier" grid cell edit can be cancelled on error', ()=>{
        pipingItemsPage.clickCancelChangesIcon();
        pipingItemsPage.getRequiredCellValue(0,"discount-multiplier-value").then((discountMultiplier)=>{
            expect(discountMultiplier).toEqual('9.99');
        })
    })

    it('Test 7 - ensure that an error message is displayed when "Discount Multiplier" grid cell is blanked out ', () => {
        pipingItemsPage.clearGridUsingBackspace(1, "discount-multiplier-value");
        pipingItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 8 - ensure that "Discount Multiplier" grid cell displays cancel changes icon on error', ()=>{
        pipingItemsPage.isCancelChangesIconDisplayed().then((cancelChangesIcon)=>{
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 9 - ensure that "Discount Multiplier" grid cell edit can be cancelled on error', ()=>{
        pipingItemsPage.clickCancelChangesIcon();
        pipingItemsPage.getRequiredCellValue(1,"discount-multiplier-value").then((discountMultiplier)=>{
            expect(discountMultiplier).toEqual('0.50');
        })
    })
});