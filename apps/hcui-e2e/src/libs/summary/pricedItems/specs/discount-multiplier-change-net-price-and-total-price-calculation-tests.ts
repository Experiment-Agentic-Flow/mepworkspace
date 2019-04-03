import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Changing Discount Multiplier Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('pricedItemsChangingDiscountMultiplierTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that net price is calculated correctly when discount multiplier is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '9.99');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual('19.98');
        })
    })

    it('Test 2 - ensure that net price column is updated correctly after discount multiplier is changed', () => {
        expect(isCorrectNetPriceDisplayed(0)).toBeTruthy();
    })

    it('Test 3 - ensure that total price is correct after discount multiplier is changed', () => {
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.TotalPrice).then((totalPrice) => {
            expect(totalPrice).toEqual('199.80')
        })
    })

    it('Test 4 - ensure that total price column is updated correctly after net price is changed', () => {
        expect(isCorrectTotalPriceDisplayed(0)).toBeTruthy();
    })

    it('Test 5 - ensure that net price is  is rounded up to nearest value when net price is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.DiscountMultiplier, '99.966');
        pricedItemsPage.clickOutsideOfGridCell();
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.NetPrice).then((netPrice) => {
            expect(netPrice).toEqual('199.93');
        })
    })
})