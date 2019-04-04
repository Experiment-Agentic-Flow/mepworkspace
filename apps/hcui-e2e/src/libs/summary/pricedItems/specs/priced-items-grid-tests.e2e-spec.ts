import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

describe('Priced Items - Grid Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsGridTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that only one header row is displayed', () => {
        expect(pricedItemsPage.getNumberOfRowsInHeadersTable()).toEqual(1);
    })

    it('Test 2 - ensure that correct number of rows are displayed in priced items data table', () => {
        expect(pricedItemsPage.getNumberOfDisplayedRowsInDataTable()).toEqual(20);
    })

    it('Test 3 - ensure that correct number of columns are  displayed in priced items table', () => {
        expect(pricedItemsPage.getNumberOfColumnsInGrid()).toEqual(14);
    })

    it('Test 4 - esnure that all header texts are correct', () => {
        pricedItemsPage.getColumnHeadersInGrid().then((headerText) => {
            expect(headerText).toEqual(['',
                'System',
                'Material',
                'Item Type',
                'Item Description',
                'Size',
                'Manufacturer',
                'Quantity',
                'Price ($)',
                'Discount\nMultiplier',
                'Net\nPrice ($)',
                'Labor\n(hrs)',
                'Total\nPrice ($)',
                'Total\nLabor (hrs)'])
        })
    })

    it('Test 5 - ensure that correct grid cell values are displayed', () => {
        expect(pricedItemsPage.getAllCellValuesForRow(0)).toEqual([
            { 'System': 'Domestic hot water' },
            { 'Material': ' Copper (Sweat)' },
            { 'ItemType': 'Fitting' },
            { 'ItemDescription': 'Reducer' },
            { 'Size': '1/4"' },
            { 'Manufacturer': 'Elkhart' },
            { 'Quantity': '10 ' },
            { 'Price': '2.00' },
            { 'DiscountMultiplier': '0.800' },
            { 'NetPrice': '1.60' },
            { 'Labor': '1.000' },
            { 'TotalPrice': '16.00' },
            { 'TotalLabor': '10.000' }])
    })

    it('Test 6 - ensure that images are displayed for all the items', () => {
        expect(pricedItemsPage.getNumberOfMaterailImages()).toEqual(20);
    })

    it('Test 7 - ensure that correct image is displayed for Material', () => {
        pricedItemsPage.getAllMaterialImages().then((materialImages) => {
            expect(materialImages).toEqual([
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', 
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png',
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', 
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png',
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', 
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png',
                browser.baseUrl + '/assets/images/material_icon_abs.png', browser.baseUrl + '/assets/images/material_icon_abs.png'
            ])
        })
    })

    it('Test 8 - ensure that "System" grid cell is not editable', () => {
        pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.System).then((gridCellIsEditable) => {
            expect(gridCellIsEditable).toBe(false);
        })
    })

    it('Test 9 - ensure that new value can be entered for "Discount Multiplier"', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.DiscountMultiplier, '9.99');
        pricedItemsPage.clickOutsideOfGridCell();
        expect(pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.DiscountMultiplier)).toEqual('9.990')
    })

    it('Test 10 - ensure that new value can be entered for "Net price"', () => {
        pricedItemsPage.enterNewValueInGridCell(1, PricedItemsGridColumns.NetPrice, '9');
        pricedItemsPage.clickOutsideOfGridCell();
        expect(pricedItemsPage.getRequiredCellValue(1, PricedItemsGridColumns.NetPrice)).toEqual('9.00')
    })

    it('Test 11 - ensure that correct row is selected when select row is checked', () => {
        pricedItemsPage.selectRows(0);
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [true, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false]
        );
    })

    it('Test 12 - ensure that all rows are selected when select all rows is checked', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true]
        );
    })

    it('Test 13 - ensure that all rows are de-selected when select all rows is unchecked', () => {
        pricedItemsPage.selectAllRows();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(
            [false, false, false, false, false, false, false, false, false, false, false, false, false, false,false, false,false, false, false, false]
        );
    })
});