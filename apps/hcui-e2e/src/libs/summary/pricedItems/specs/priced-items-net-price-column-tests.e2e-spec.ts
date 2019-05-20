import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Net Price Column Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsNetPriceColumnTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that "Net Price ($)" grid cell is editable', () => {
        pricedItemsPage.isGridCellEditable(1, PricedItemsGridColumns.NetPrice).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 2 - ensure that "Net Price ($)" grid cell throws an error when a value greater than 99,999.0 is entered', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '100000');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 3 - ensure that error message text is correct when  a value greater than 99,999.0 is entered in "Net Price ($)" grid cell', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Net price must be between 0.00 and 99999.00');
        })
    })


    it('Test 4 - ensure that "Net Price ($)" grid cell displays cancel changes icon on error - boundry value ( above maximum )', () => {
        pricedItemsPage.isCancelChangesIconDisplayed().then((cancelChangesIcon) => {
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 5 - ensure that "Net Price ($)" grid cell edit can be cancelled on error', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual('1.00');
        })
    })

    it('Test 6 - ensure that new value can be entered for "Net Price ($)"', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '5,432');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual('5,432.00');
        })
    })

    it('Test 7 - ensure that "Net Price ($)" grid cell does not throw an error when blanked out', () => {
        pricedItemsPage.clearGridUsingBackspace(1, PricedItemsGridColumns.NetPrice);
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(false);
        })
    })

    it('Test 8 - ensure that "Net Price ($)" grid cell throws an error when negative value is entered', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '-1.00');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 9 - ensure that error message text is correct when  -1 is entered in "Net Price ($)" grid cell', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Net price must be between 0.00 and 99999.00');
        })
    })

    it('Test 10 - ensure that "Net Price ($)" grid cell edit can be cancelled on error - negative value', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual('5,432.00');
        })
    })

});