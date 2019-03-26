import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";

const dateFormat = require('dateformat');

describe('Priced Items - Search Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsSearchTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that correct number of rows are displayed when searched for "System" column', () => {
        pricedItemsPage.enterTextInPricedItemsSearchBox('Cold');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInPricedItemsDataTable()).toEqual(1);
    })

    it('Test 2 - ensure that data is correct when searched for "System" column', () => {
        expect(pricedItemsPage.getAllCellValuesForRow(0)).toEqual([
            { 'System': 'Cold water' },
            { 'Material': ' Copper (Sweat)' },
            { 'ItemType': 'Fitting' },
            { 'ItemDescription': '90 Elbow' },
            { 'Size': '1/2"' },
            { 'Manufacturer': 'Mueller' },
            { 'Quantity': '20 ' },
            { 'Price': '3.00' },
            { 'DiscountMultiplier': '1.000' },
            { 'NetPrice': '3.00' },
            { 'Labor': '0.500' },
            { 'TotalPrice': '60.00' },
            { 'TotalLabor': '10.000' }])
    })

    it('Test 3 - ensure that correct number of rows are displayed when text in search box is cleared', () => {
        pricedItemsPage.clearTextInSearchBox();
        expect(pricedItemsPage.getNumberOfDisplayedRowsInPricedItemsDataTable()).toEqual(6);
    })

    it('Test 4 - ensure that correct number of rows are displayed when searched for ""Material" column', () => {
        pricedItemsPage.enterTextInPricedItemsSearchBox('Weld');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInPricedItemsDataTable()).toEqual(2);
    })

    it('Test 5 - ensure that search box can be cleared using backspace', () => {
        pricedItemsPage.clearSearchBoxUsingBackspace();
        expect(pricedItemsPage.getNumberOfDisplayedRowsInPricedItemsDataTable()).toEqual(6);
    })

    it('Test 6 - correct number of rows are displayed when searched for "Item Type" column', () => {
        pricedItemsPage.enterTextInPricedItemsSearchBox('Fitting');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInPricedItemsDataTable()).toEqual(4);
    })

    it('Test 7 - correct number of rows are displayed when searched for "Item Description" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInPricedItemsSearchBox('45')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInPricedItemsDataTable()).toEqual(1);
    })

    it('Test 8 - correct number of rows are displayed when searched for "Manufacturer" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInPricedItemsSearchBox('Elk')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInPricedItemsDataTable()).toEqual(3);
    })

    it('Test 9 - ensure that no data to display is handled well', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInPricedItemsSearchBox('test')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInPricedItemsDataTable()).toEqual(0);
    })
})