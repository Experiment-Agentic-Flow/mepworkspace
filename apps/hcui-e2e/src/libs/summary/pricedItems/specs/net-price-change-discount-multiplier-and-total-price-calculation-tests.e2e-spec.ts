import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectDiscountMultiplierDisplayed } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Changing Net Price Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('pricedItemsChangingNetPriceTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that discount multiplier is calculated correctly when net price is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '99.99');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('49.995');
        })
    })

    it('Test 2 - ensure that discount multiplier column is updated correctly after net price is changed', () => {
        expect(isCorrectDiscountMultiplierDisplayed(0)).toBeTruthy();
    })

    it('Test 3 - ensure that total price is correct after net price is changed', () => {
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.TotalPrice).then((totalPrice) => {
            expect(totalPrice).toEqual('999.90')
        })
    })

    it('Test 4 - ensure that total price column is updated correctly after net price is changed', () => {
        expect(isCorrectTotalPriceDisplayed(0)).toBeTruthy();
    })

    it('Test 5 - ensure that net price can be changed to a value which leads to recalculated discount multiplier value to be greater than permitted value', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '300.00');
        pricedItemsPage.clickOutsideOfGridCell();
        expect(isCorrectDiscountMultiplierDisplayed(0)).toBeTruthy();
    })

    it('Test 6 - ensure that discount multiplier value is correct when net price is changed to a value which leads to discount multiplier being greater than permitted value', () => {
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('150.000');
        })
    })

    it(' Test 7 - ensure that discount multiplier is rounded up to nearest value when net price is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '269.99');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discountMultiplier) => {
            expect(discountMultiplier).toEqual('134.995');
        })
    })

    it('Test 8 - ensure that discount multiplier is 0 when net price is 0', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '0');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.DiscountMultiplier).then((discount) => {
            expect(discount).toEqual('0.000');
        })
    })

    it('Test 9 - ensure that total Price is 0 when net price is 0', () => {
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.TotalPrice).then((totalPrice) => {
            expect(totalPrice).toEqual('0.00');
        })
    })

})