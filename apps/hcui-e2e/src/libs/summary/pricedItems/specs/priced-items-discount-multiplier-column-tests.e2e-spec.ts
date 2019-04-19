import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Discount Multiplier Column Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsDiscountMultiplierColumnTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that "Discount Multiplier" grid cell is editable', () => {
        pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.DiscountMultiplier).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 2 - ensure that new value can be entered for "Discount Multiplier"', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '9.990');
        pricedItemsPage.clickOutsideOfGridCell();

        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('9.990');
        })
    })

    it('Test 3 - ensure that "Discount Multiplier" grid cell throws an error when a value greater than 99.999 is entered', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '100');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 4 - ensure that error message text is correct when a value greater than 99.999 is entered in "Discount Multiplier"', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Discount multiplier must be a number between 0.001 and 99.999');
        })
    })

    it('Test 5 - ensure that "Discount Multiplier" grid cell displays cancel changes icon  when a value greater than 99.999 is entered in "Discount Multiplier"', () => {
        pricedItemsPage.isCancelChangesIconDisplayed().then((cancelChangesIcon) => {
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 6 - ensure that "Discount Multiplier" grid cell edit can be cancelled on error when a value greater than 99.999 is entered in "Discount Multiplier"', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('9.990');
        })
    })

    it('Test 7 - ensure that an error message is displayed when "Discount Multiplier" grid cell is blanked out ', () => {
        pricedItemsPage.clearGridUsingBackspace(1, PricedItemsGridColumns.DiscountMultiplier);
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 8 - ensure that "Discount Multiplier" grid cell displays cancel changes icon on error when blanked out', () => {
        pricedItemsPage.isCancelChangesIconDisplayed().then((cancelChangesIcon) => {
            expect(cancelChangesIcon).toBe(true);
        })
    })

    it('Test 9 - ensure that "Discount Multiplier" grid cell edit can be cancelled on error when blanked out', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('0.500');
        })
    })

    it('Test 10 - ensure that an error message is displayed when "Discount Multiplier" is set to -1', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '-1.000');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 11 - ensure that correct error message is displayed when "Discount Multiplier" is set to -1', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Discount multiplier must be a number between 0.001 and 99.999');
        })
    })

    it('Test 12 - ensure that "Discount Multiplier" edit can be cancelled when set to -1', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('9.990');
        })
    })

    it('Test 13 - ensure that an error message is displayed when "Discount Multiplier" is set to less than lower value allowed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '0.000');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 14 - ensure that correct error message is displayed when "Discount Multiplier" is set to less than lower value allowed', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Discount multiplier must be a number between 0.001 and 99.999');
        })
    })

    it('Test 15 - ensure that "Discount Multiplier" edit can be cancelled  when "Discount Multiplier" is set to less than lower value allowed', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('9.990');
        })
    })
});