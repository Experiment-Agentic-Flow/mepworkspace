import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { WarningsPage } from "../pages/missing-net-price-and-labor-warning.page";
import { browser } from "protractor";

describe('Priced Items - missing labor warning tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const warningsPage = new WarningsPage();
    const estimateName = generateUniqueName('PricedItemsZeroNetPriceWarningTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that warning message is displayed for missing labor items', () => {
        warningsPage.isLaborWarningDisplayed().then((laborWarningDisplayed) => {
            expect(laborWarningDisplayed).toBeTruthy();
        })
    })

    it('Test 2 - ensure that grid cells with missing net price are highlighted', () => {
        warningsPage.isGridCellHighlighted(1, PricedItemsGridColumns.NetPrice).then((gridCellHighlighted) => {
            expect(gridCellHighlighted).toBeTruthy();
        })
    })

    it('Test 3 - ensure that warning message is correct for missing labor items', () => {
        warningsPage.getNumberOfRowsWithMissingLabor().then((noOfRows) => {
            if (noOfRows <= 1) expect(warningsPage.laborWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items is missing labor.');
            else expect(warningsPage.laborWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items are missing labor.');
        })
    })

    it('Test 4 - ensure that warning message is updated when labor is entered for one of the items with missing labor', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '24.000');
        warningsPage.getNumberOfRowsWithMissingLabor().then((noOfRows) => {
            if (noOfRows <= 1) expect(warningsPage.laborWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items is missing labor.');
            else expect(warningsPage.laborWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items are missing labor.');
        })
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '0.000');
    })

    it('Test 5 - ensure that show items link text is correct', () => {
        expect(warningsPage.showItemsLink.getText()).toEqual('Show these items');
    })

    it('Test 6 - ensure that number of rows displayed is correct when "Show these items" link is clicked', () => {
        warningsPage.showItemsWithMissingInformation();
        pricedItemsPage.getNumberOfDisplayedRowsInDataTable().then((noOfDisplayedRows) => {
            warningsPage.getTotalNumberOfRowsWithMissingInformation().then((noOfExpectedRows) => {
                expect(noOfDisplayedRows).toEqual(noOfExpectedRows);
            })
        })
    })

    it('Test 7 - ensure that show items link text is correct', () => {
        expect(warningsPage.showItemsLink.getText()).toEqual('Show all items');
    })

    it('Test 8 - ensure that number of rows displayed is correct when "Show all items" link is clicked', () => {
        warningsPage.showAllItems();
        pricedItemsPage.getNumberOfDisplayedRowsInDataTable().then((noOfDisplayedRows) => {
            expect(noOfDisplayedRows).toEqual(21);
        })
    })

    it('FAILING !!! Test 9 - ensure that labor can be entered while list is filtered and list is updated as expected', async() => {
        warningsPage.showItemsWithMissingInformation();
        const noOfExpectedRows = await warningsPage.getTotalNumberOfRowsWithMissingInformation();
        pricedItemsPage.enterNewValueInGridCell(3, PricedItemsGridColumns.Labor, '0.250');        
        pricedItemsPage.getNumberOfDisplayedRowsInDataTable().then((noOfDisplayedRows) => {
            expect(noOfDisplayedRows).toEqual(noOfExpectedRows-1);
        })
    })

    it('FAILING !!! Test 10 - ensure that show items link is correct after missing labor is entered for one of the items', async() => {
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        if(noOfDisplayedRows === 21) expect(warningsPage.showItemsLink.getText()).toEqual('Show these items');
        else expect(warningsPage.showItemsLink.getText()).toEqual('Show all items');
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '0.250');
    })

    it('Test 11 - ensure that labor warning message is not displayed when labor is entered for all the items with missing labor', () => {
        warningsPage.enteLaborForAllRowsWithMissingLabor();
        browser.sleep(5000);
        warningsPage.isLaborWarningDisplayed().then((warningDisplayed) => {
            expect(warningDisplayed).toBeFalsy();
        })
    })
})