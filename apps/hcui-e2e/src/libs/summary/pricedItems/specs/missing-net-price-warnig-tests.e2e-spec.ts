import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { WarningsPage } from "../pages/missing-net-price-and-labor-warning.page";
import { browser } from "protractor";

describe('Priced Items - missing net price warning tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const warningsPage = new WarningsPage();
    const estimateName = generateUniqueName('PricedItemsMissingNetPriceWarningTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that warning message is displayed for missing net price items', () => {
        warningsPage.isNetPriceWarningDisplayed().then((warningDisplayed) => {
            expect(warningDisplayed).toBeTruthy();
        })
    })

    it('Test 2 - ensure that grid cells with missing net price are highlighted', () => {
        warningsPage.isGridCellHighlighted(0, PricedItemsGridColumns.NetPrice).then((gridCellHighlighted) => {
            expect(gridCellHighlighted).toBeTruthy();
        })
    })

    it('Test 3 - ensure that warning message is correct for missing net price items', () => {
        warningsPage.getNumberOfRowsWithMissingNetPrice().then((noOfRows) => {
            if(noOfRows <= 1) expect(warningsPage.netPriceWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items is missing a material price.');
            else expect(warningsPage.netPriceWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items are missing material prices.'); 
        })
    })

    it('Test 4 - ensure that warning message is updated when net price is entered for one of the items with missing net price', () => {
        pricedItemsPage.enterNewValueInGridCell(7, PricedItemsGridColumns.NetPrice, '9.00');
        warningsPage.getNumberOfRowsWithMissingNetPrice().then((noOfRows) => {
            if(noOfRows <= 1) expect(warningsPage.netPriceWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items is missing a material price.');
            else expect(warningsPage.netPriceWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items are missing material prices.');
        })
        pricedItemsPage.enterNewValueInGridCell(7, PricedItemsGridColumns.NetPrice, '0.00');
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

    it('FAILING !!! Test 9 - ensure that net price can be entered while list is filtered and list is updated as expected', async() => {
        warningsPage.showItemsWithMissingInformation();
        const expectedNoOfRows = await warningsPage.getTotalNumberOfRowsWithMissingInformation();
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '9.00');
        pricedItemsPage.getNumberOfDisplayedRowsInDataTable().then((noOfDisplayedRows) => {
            expect(noOfDisplayedRows).toEqual(expectedNoOfRows-1);
        })
    })

    it('FAILING !!! Test 10 - ensure that show items link is correct after missing net price is entered for one of the items', async() => {
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        if(noOfDisplayedRows === 21) expect(warningsPage.showItemsLink.getText()).toEqual('Show these items');
        else expect(warningsPage.showItemsLink.getText()).toEqual('Show all items');
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '0.00');
    })

    it('Test 11 - ensure that net price warning message is not displayed when net price is entered for all the items with missing net price', () => {
        warningsPage.enterNetPriceForAllRowsWithMissingNetPrice();
        browser.sleep(5000);
        warningsPage.isNetPriceWarningDisplayed().then((warningDisplayed) => {
            expect(warningDisplayed).toBeFalsy();
        })
    })
})