import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { WarningsPage } from "../../pages/missing-net-price-and-labor-warning.page";
import { browser } from "protractor";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - missing net price warning tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const warningsPage = new WarningsPage();
    const estimateName = generateUniqueName('PricedItemsMissingNetPriceWarningTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);

        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            takeoffData);

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that warning message is displayed for missing net price items', () => {
        warningsPage.isNetPriceWarningDisplayed().then((netPricewarningDisplayed) => {
            expect(netPricewarningDisplayed).toBeTruthy();
        })
    })

    it('Test 2 - ensure that grid cells with missing net price are highlighted', async () => {
        const row = await warningsPage.getRowNumbersWithMissingNetPrice();
        const gridCellHighlighted = await warningsPage.isGridCellHighlighted(row[0], PricedItemsGridColumns.NetPrice);
        expect(gridCellHighlighted).toBeTruthy();
    })

    it('Test 3 - ensure that warning message is correct for missing net price items', async () => {
        const noOfRows = await warningsPage.getNumberOfRowsWithMissingNetPrice();
        if (noOfRows <= 1) expect(warningsPage.netPriceSingularWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items is missing a material price.');
        else expect(warningsPage.netPriceWarningPluralWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items are missing material prices.');
    })

    it('Test 4 - ensure that warning message is updated when net price is entered for one of the items with missing net price', async () => {
        const row = await warningsPage.getRowNumbersWithMissingNetPrice();
        await pricedItemsPage.enterNewValueInGridCell(row[0], PricedItemsGridColumns.NetPrice, '9.00');
        const noOfRows = await warningsPage.getNumberOfRowsWithMissingNetPrice();

        if (noOfRows <= 1) {
            await expect(warningsPage.netPriceSingularWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items is missing a material price.');
        }
        else {
            await expect(warningsPage.netPriceWarningPluralWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items are missing material prices.');
        }

        await pricedItemsPage.enterNewValueInGridCell(row[0], PricedItemsGridColumns.NetPrice, '0.00');
    })

    it('Test 5 - ensure that show items link text is correct', () => {
        expect(warningsPage.showItemsLink.getText()).toEqual('Show these items');
    })

    it('Test 6 - ensure that number of rows displayed is correct when "Show these items" link is clicked', () => {
        warningsPage.clickShowItemsWithMissingInformationLink();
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
        warningsPage.clickShowAllItemsLink();
        pricedItemsPage.getNumberOfDisplayedRowsInDataTable().then((noOfDisplayedRows) => {
            expect(noOfDisplayedRows).toEqual(25);
        })
    })

    it('Test 9 - ensure that net price can be entered while list is filtered and list is updated as expected', async () => {
        await warningsPage.clickShowItemsWithMissingInformationLink();
        const expectedNoOfRows = await warningsPage.getTotalNumberOfRowsWithMissingInformation();
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '9.00');
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        const labor = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0);

        if(labor[0] === null || labor[0] === '0.00' || labor[0] === '') {
            await expect(noOfDisplayedRows).toEqual(expectedNoOfRows);
        }
        else {
            await expect(noOfDisplayedRows).toEqual(expectedNoOfRows-1);
        }
    })

    it('Test 10 - ensure that show items link is correct after missing net price is entered for one of the items', async () => {
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        if (noOfDisplayedRows === 21) expect(warningsPage.showItemsLink.getText()).toEqual('Show these items');
        else expect(warningsPage.showItemsLink.getText()).toEqual('Show all items');
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '0.00');
    })

    it('Test 11 - ensure that net price warning message is not displayed when net price is entered for all the items with missing net price', async () => {
        await warningsPage.enterNetPriceForAllRowsWithMissingNetPrice();
        await expect(warningsPage.isNetPriceWarningDisplayed()).toBeFalsy();
    })
})