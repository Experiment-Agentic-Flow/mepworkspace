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

    it('Test 3 - ensure that an error message is displayed when "Discount Multiplier" is set to -1', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '-1.000');
        pricedItemsPage.isInvalidValueErrorMessageDisplayed().then((invalidValueErrorMessage) => {
            expect(invalidValueErrorMessage).toBe(true);
        })
    })

    it('Test 4 - ensure that correct error message is displayed when "Discount Multiplier" is set to -1', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessageText) => {
            expect(errorMessageText).toEqual('Discount multiplier must be a number greater than or equal to 0');
        })
    })

    it('Test 5 - ensure that "Discount Multiplier" edit can be cancelled when set to -1', () => {
        pricedItemsPage.clickCancelChangesIcon();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('9.990');
        })
    })
 });