import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PipingItemsPage } from "../pages/piping-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";

const dateFormat = require('dateformat');

describe('Piping Items - Net Price Column Tests', () => {
    const pipingItemsPage = new PipingItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PipingItemsNetPriceColumnTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that "Net Price ($)" grid cell is editable', () => {
        pipingItemsPage.isGridCellEditable(1, "net-price-value").then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 2 - ensure that "Net Price ($)" grid cell throws an error when a value greater than 99,999.0 is entered', () => {
        pipingItemsPage.enterNewValueInGrdiCell(1, "net-price-value",'100000');
        pipingItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 3 - ensure that error message text is correct when  a value greater than 99,999.0 is entered in "Net Price ($)" grid cell', () => {
        pipingItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Net price must be between 0.01 and 99999.00');
        })
    })


    it('Test 4 - ensure that "Net Price ($)" grid cell displays cancel changes icon on error', () => {
        pipingItemsPage.isCancelChangesIconDisplayed().then((cancelChangesIcon) => {
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 5 - ensure that "Net Price ($)" grid cell edit can be cancelled on error', () => {
        pipingItemsPage.clickCancelChangesIcon();
        pipingItemsPage.clickOutsideOfGrdiCell();
        pipingItemsPage.getRequiredCellValue(1,"net-price-value").then((netPrice)=>{
            expect(netPrice).toEqual('2.00');
        })
    })

    it('Test 6 - ensure that new value can be entered for "Net Price ($)"', () => {
        pipingItemsPage.enterNewValueInGrdiCell(1, "net-price-value",'5432');
        pipingItemsPage.clickOutsideOfGrdiCell();
        pipingItemsPage.getRequiredCellValue(1,"net-price-value").then((netPrice)=>{
            expect(netPrice).toEqual('5432.00');
        })
    })

    it('Test 7 - ensure that an error message is displayed when "Net Price ($)" grid cell is blanked out ', () => {
        pipingItemsPage.clearGridUsingBackspace(1, "net-price-value");
        pipingItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 8 - ensure that error message text is correct when "Net Price ($)" grid cell is blanked out ', () => {
        pipingItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Net price is a required value');
        })
    })    

    it('Test 9 - ensure that a cancel changes icon is displayed when "Net Price ($)" grid cell is blanked out ', () => {
        pipingItemsPage.isCancelChangesIconDisplayed().then((cancelChangesIcon) => {
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 10 - ensure that "Net Price ($)" grid cell edit can be cancelled on error ', () => {
        pipingItemsPage.clickCancelChangesIcon();
        pipingItemsPage.clickOutsideOfGrdiCell();
        pipingItemsPage.getRequiredCellValue(1,"net-price-value").then((netPrice)=>{
            expect(netPrice).toEqual('5432.00');
        })
    })
});