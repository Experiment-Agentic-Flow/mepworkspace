import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Search Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsSearchTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that correct number of rows are displayed when searching on "System" column', () => {
        pricedItemsPage.enterTextInSearchBox('Cold');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(5);
    })

    it('Test 2 - ensure that data is correct when searching on "System" column', () => {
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
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(20);
    })

    it('Test 4 - ensure that correct number of rows are displayed when searching on "Material" column', () => {
        pricedItemsPage.enterTextInSearchBox('Weld');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(6);
    })

    it('Test 5 - ensure that search box can be cleared using backspace', () => {
        pricedItemsPage.clearSearchBoxUsingBackspace();
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(20);
    })

    it('Test 6 - correct number of rows are displayed when searching on "Item Type" column', () => {
        pricedItemsPage.enterTextInSearchBox('Fitting');
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(13);
    })

    it('Test 7 - correct number of rows are displayed when searching on "Item Description" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('45')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(3);
    })

    it('Test 8 - ensure that no data is displayed when searched on "Size" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('"')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 9 - correct number of rows are displayed when searching on "Manufacturer" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('Elk')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(11);
    })    

    it('FAILING !! - Test 10 - ensure that no data is displayed when searched on "Quantity" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('ft')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('FAILING !! - Test 11 - ensure that no data is displayed when searched on "Price" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('2.')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })    

    it('Test 12 - ensure that no data is displayed when searched on "Discount Multiplier" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('2.33')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 13 - ensure that no data is displayed when searched on "Net Price" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('4.')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('FAILING !! - Test 14 - ensure that no data is displayed when searched on "Labor" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('0.5')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 15 - ensure that no data is displayed when searched on "Total Price" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('46.')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })

    it('Test 16 - ensure that no data is displayed when searched on "Total Labor" column', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('5.5')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })     
    
    it('Test 17 - ensure that no data is displayed when searching for item that does not exist', () => {
        pricedItemsPage.clearTextInSearchBox();
        pricedItemsPage.enterTextInSearchBox('test')
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(0);
    })
})