import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { isCorrectTotalPriceDisplayed, isCorrectNetPriceDisplayed, isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Apply discount multiplier when grouped calculation Tests:', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierPopUpTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);

        secondaryNavigationPage.clickSummaryLink();
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.expandGroup('Chilled water');
        pricedItemsPage.expandGroup('Cold water');
        pricedItemsPage.expandGroup('Domestic hot water');
        pricedItemsPage.selectRows(0, 1, 6, 7, 9, 10);
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier(9.0);
        pricedItemsPage.clickChangeDiscountMultiplierButton();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that discount multiplier is applied correctly when multiple grouped rows are selected', () => {
        pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.DiscountMultiplier, 0, 1, 6, 7, 9, 10).then((cellValues) => {
            expect(cellValues).toEqual(['9.000', '9.000', '9.000', '9.000', '9.000', '9.000']);
        })
    })

    it('Test 2 - ensure that net price is correct after new discount mutiplier is applied to multiple grouped rows', () => {
        pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 0, 1, 6, 7, 9, 10).then((cellValues) => {
            expect(cellValues).toEqual(['18.00', '4.50', '27.00', '27.00', '18.00', '45.00']);
        })
    })

    it('Test 3 - ensure that net price calculation is correct after new discount mutiplier is applied to multiple grouped rows', () => {
        expect(isCorrectNetPriceDisplayed(0, 1, 6, 7, 9, 10)).toEqual([true, true, true, true, true, true]);
    })

    it('Test 4 - ensure that total price is correct after new discount mutiplier is applied', () => {
        pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.TotalPrice, 0, 1, 6, 7, 9, 10).then((cellValues) => {
            expect(cellValues).toEqual(['180.00', '45.00', '540.00', '675.00', '270.00', '765.00']);
        })
    })

    it('Test 5 - ensure that total price calculation is correct after new discount mutiplier is applied to multiple grouped rows', () => {
        expect(isCorrectTotalPriceDisplayed(0, 1, 6, 7, 9, 10)).toEqual([true, true, true, true, true, true]);
    })

    it('Test 6 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 1', () => {
        pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled water').then((groupHeaderCellValues) => {
            expect(groupHeaderCellValues[2]).toEqual('260.00');
        })
    })

    it('Test 7 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 2', () => {
        pricedItemsPage.getCellValuesForGroupHeaderRow('Cold water').then((groupHeaderRowValues) => {
            expect(groupHeaderRowValues[2]).toEqual('2,325.00');
        })
    })

    it('Test 8 - ensure that group total is correct when discount multiplier is applied to multiple grouped rows - group 3', () => {
        pricedItemsPage.getCellValuesForGroupHeaderRow('Domestic hot water').then((groupHeaderRowValues) => {
            expect(groupHeaderRowValues[2]).toEqual('164.20');
        })
    })

    it('Test 9 - ensure that group total calculation is correct when discount multiplier is applied to multiple grouped rows - group 1', () => {
        pricedItemsPage.collapseGroup('Cold water');
        pricedItemsPage.collapseGroup('Domestic hot water');
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Chilled water')).toBeTruthy();
    })

    it('Test 10 - ensure that group total calculation is correct when discount multiplier is applied to multiple grouped rows - group 2', () => {
        pricedItemsPage.collapseGroup('Chilled water');
        pricedItemsPage.expandGroup('Cold water');
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Cold water')).toBeTruthy();
    })

    it('Test 11 - ensure that group total calculation is correct when discount multiplier is applied to multiple grouped rows - group 3', () => {
        pricedItemsPage.collapseGroup('Cold water');
        pricedItemsPage.expandGroup('Domestic hot water');
        expect(isCorrectTotalPriceSummaryDisplayedForGroupHeaderRow('Domestic hot water')).toBeTruthy();
    })
})