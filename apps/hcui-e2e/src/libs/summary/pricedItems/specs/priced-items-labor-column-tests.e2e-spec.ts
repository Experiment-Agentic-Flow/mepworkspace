import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Labor column Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsLaborColumnTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that "Labor (hrs)" grid cell is editable', () => {
        pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.Labor).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 2 - ensure that "Total Labor (hrs)" is calculated correctly when Labor is changed', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '0.250')
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.TotalLabor).then((totalLabor) => {
            expect(totalLabor).toEqual('2.500');
        })
    })

    it('Test 3 - ensure that "Labor (hrs)" can be 0', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '0.000')
        pricedItemsPage.getRequiredCellValue(0, PricedItemsGridColumns.TotalLabor).then((totalLabor) => {
            expect(totalLabor).toEqual('0.000');
        })
    })

    it('Test 3 - ensure that cancel changes icon is displayed when "Labor (hrs)" cis set to -1', () => {
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, '-1.00')
        expect(pricedItemsPage.isCancelChangesIconDisplayed()).toBeTruthy();
    })

    it('Test 4 - ensure that invalid error message is displayed when "Labor (hrs)" is set to -1', () => {
        expect(pricedItemsPage.isInvalidValueErrorMessageDisplayed()).toBeTruthy();
    })

    it('Test 5 - ensure that invalid error message text is correct when "Labor (hrs)" is set to -1', () => {
        pricedItemsPage.getErrorMessageText().then((errorMessage) => {
            expect(errorMessage).toEqual('Labor must be a value of 0.0 or greater');
        })
    })
});