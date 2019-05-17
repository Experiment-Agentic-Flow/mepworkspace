import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { WarningsPage } from "../pages/missing-net-price-and-labor-warning.page";
import { browser } from "protractor";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";

describe('Priced Items - missing net price warning tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const warningsPage = new WarningsPage();
    const estimateName = generateUniqueName('PricedItemsMissingNetPriceWarningTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + fileName,
            takeoffData);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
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
        pricedItemsPage.enterNewValueInGridCell(row[0], PricedItemsGridColumns.NetPrice, '9.00');
        const noOfRows = await warningsPage.getNumberOfRowsWithMissingNetPrice();
        if (noOfRows <= 1) expect(warningsPage.netPriceSingularWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items is missing a material price.');
        else expect(warningsPage.netPriceWarningPluralWarning.getText()).toEqual('' + noOfRows + ' of your Priced Items are missing material prices.');
        pricedItemsPage.enterNewValueInGridCell(row[0], PricedItemsGridColumns.NetPrice, '0.00');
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
            expect(noOfDisplayedRows).toEqual(takeoffData.length);
        })
    })

    it('Test 9 - ensure that net price can be entered while list is filtered and list is updated as expected', async () => {
        warningsPage.clickShowItemsWithMissingInformationLink();
        const expectedNoOfRows = await warningsPage.getTotalNumberOfRowsWithMissingInformation();
        pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.NetPrice, '9.00');
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        const labor = await pricedItemsPage.getCellValueForRows(PricedItemsGridColumns.Labor, 0);
        if(labor[0] === null || labor[0] === '0.00' || labor[0] === '') 
        expect(noOfDisplayedRows).toEqual(expectedNoOfRows);
        else expect(noOfDisplayedRows).toEqual(expectedNoOfRows-1);
    })

    it('Test 10 - ensure that show items link is correct after missing net price is entered for one of the items', async () => {
        const noOfDisplayedRows = await pricedItemsPage.getNumberOfDisplayedRowsInDataTable();
        if (noOfDisplayedRows === 21) expect(warningsPage.showItemsLink.getText()).toEqual('Show these items');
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