import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { calculateMaterialTotal, isCorrectMaterialTotalDisplayed } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - List price = 0 tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItems0ListPriceTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    });

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that discount multiplier is blank when list price is 0', () => {
        expect(pricedItemsPage.getAllCellValuesForRow(20)).toEqual([
            { 'System': 'Domestic hot water' },
            { 'Material': ' Copper (Sweat)' },
            { 'ItemType': 'Fitting' },
            { 'ItemDescription': '90 Elbow' },
            { 'Size': '1/2"' },
            { 'Manufacturer': 'Elkhart' },
            { 'Quantity': '17 ft' },
            { 'Price': '0.00' },
            { 'DiscountMultiplier': '' },
            { 'NetPrice': '5.00' },
            { 'Labor': '1.000' },
            { 'TotalPrice': '85.00' },
            { 'TotalLabor': '17.000' }])
    })

    it('Test 2 - ensure that discount multiplier is blank in exported file when list price is 0', () => {

    })

    it('Test 3 - ensure that discount multiplier is not editable when list price is 0', () => {
        pricedItemsPage.isGridCellEditable(20, PricedItemsGridColumns.DiscountMultiplier).then((gridCellEditable) => {
            expect(gridCellEditable).toEqual(false);
        })
    })

    it('Test 4 - ensure that when bulk update discount multiplier is not applied to 0 priced items', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier('11');
        pricedItemsPage.changeMultiplierButton.click();
        expect(pricedItemsPage.getAllCellValuesForRow(20)).toEqual([
            { 'System': 'Domestic hot water' },
            { 'Material': ' Copper (Sweat)' },
            { 'ItemType': 'Fitting' },
            { 'ItemDescription': '90 Elbow' },
            { 'Size': '1/2"' },
            { 'Manufacturer': 'Elkhart' },
            { 'Quantity': '17 ft' },
            { 'Price': '0.00' },
            { 'DiscountMultiplier': '' },
            { 'NetPrice': '5.00' },
            { 'Labor': '1.000' },
            { 'TotalPrice': '85.00' },
            { 'TotalLabor': '17.000' }])
    })
})