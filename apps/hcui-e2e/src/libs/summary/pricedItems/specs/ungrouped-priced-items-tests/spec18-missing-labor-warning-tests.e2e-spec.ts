import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { WarningsPage } from "../../pages/missing-net-price-and-labor-warning.page";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { takeoffData } from "../../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - missing labor warning tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const warningsPage = new WarningsPage();
    const estimateName = generateUniqueName('PricedItemsMissingLaborWarningTests');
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

    it('Test 1 - ensure that warning message is displayed for missing labor items', async () => {
        const laborWarningDisplayed = await warningsPage.isLaborWarningDisplayed();
        await expect(laborWarningDisplayed).toBeTruthy();
    })

    it('Test 2 - ensure that grid cells with missing net price are highlighted', async () => {
        const row = await warningsPage.getRowNumbersWithMissingLabor();
        const gridCellHighlighted = await warningsPage.isGridCellHighlighted(row[0], PricedItemsGridColumns.Labor);
        expect(gridCellHighlighted).toBeTruthy();
    })

    it('Test 3 - ensure that warning message is correct for missing labor items', async () => {
        const noOfRows = await warningsPage.getNumberOfRowsWithMissingLabor();
        if (noOfRows <= 1) expect(warningsPage.laborSingularWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items is missing labor.');
        else expect(warningsPage.laborPluralWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items are missing labor.');
    })

    it('Test 4 - ensure that warning message is updated when labor is entered for one of the items with missing labor', async () => {
        const row = await warningsPage.getRowNumbersWithMissingLabor();
        await pricedItemsPage.enterNewValueInGridCell(row[0], PricedItemsGridColumns.Labor, '24.000');
        const noOfRows = await warningsPage.getNumberOfRowsWithMissingLabor();
        if (noOfRows <= 1) {
            await expect(warningsPage.laborSingularWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items is missing labor.');
        }
        else {
            await expect(warningsPage.laborPluralWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items are missing labor.');
        }

        await pricedItemsPage.enterNewValueInGridCell(row[0], PricedItemsGridColumns.Labor, '0.000');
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

    it('Test 8 - ensure that number of rows displayed is correct when "Show all items" link is clicked', async () => {
        await warningsPage.clickShowAllItemsLink();
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        await expect(noOfDisplayedRows).toEqual(25);
    })

    it('Test 9 - ensure that labor can be entered while list is filtered and list is updated as expected', async () => {
        warningsPage.clickShowItemsWithMissingInformationLink();

        const noOfExpectedRows = await warningsPage.getTotalNumberOfRowsWithMissingInformation();

        await pricedItemsPage.enterNewValueInGridCell(2, PricedItemsGridColumns.Labor, '0.250');

        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        const netPrice = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.NetPrice, 2);

        if (netPrice[0] === null || netPrice[0] === '0.00' || netPrice[0] === '')
            await expect(noOfDisplayedRows).toEqual(noOfExpectedRows);
        else
            await expect(noOfDisplayedRows).toEqual(noOfExpectedRows - 1);
    })

    it('Test 10 - ensure that show items link is correct after missing labor is entered for one of the items', async () => {
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        if (noOfDisplayedRows === 21) await expect(warningsPage.showItemsLink.getText()).toEqual('Show these items');
        else await expect(warningsPage.showItemsLink.getText()).toEqual('Show all items');
        await pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.Labor, '0.250');
    })

    it('Test 11 - ensure that labor warning message is not displayed when labor is entered for all the items with missing labor', async () => {
        await warningsPage.enterLaborForAllRowsWithMissingLabor();
        await expect(warningsPage.isLaborWarningDisplayed()).toBeFalsy();
    })
})