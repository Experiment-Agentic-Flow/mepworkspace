import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";

const dateFormat = require('dateformat');

describe('Priced Items - Grid Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PricedItemsGridTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(()=>{
        deleteAllEstimates();
    })

    it('Test 1 - ensure that only one header row is displayed', ()=>{
        expect(pricedItemsPage.getNumberOfRowsInPricedItemsHeadersTable()).toEqual(1);
    })

    it('Test 2 - ensure that correct number of rows are displayed in priced items data table', ()=>{
        expect(pricedItemsPage.getNumberOfDisplayedRowsInPricedItemsDataTable()).toEqual(2);
    })

    it('Test 3 - ensure that correct number of columns are  displayed in priced items table', ()=>{
        expect(pricedItemsPage.getNumberOfColumnsInPricedItemsGrid()).toEqual(14);
    })

    it('Test 4 - esnure that all header texts are correct', ()=>{
        pricedItemsPage.getColumnHeadersInPricedItemsGrid().then((headerText)=>{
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

    it('Test 5 - ensure that correct grid cell values are displayed', ()=>{
        expect(pricedItemsPage.getAllCellValuesForRow(0)).toEqual([
            { null : '' } ,
            {  'system-value': 'Domestic hot water' },
            { 'material-value' : ' Copper (Sweat)'},
            {  'item-type-value':'Fitting' },
            {  'item-description-value':'Reducer' },
            {  'size-value':'1/4"' },
            {  'manufacturer-value':'Elkhart' },
            {  'quantity-value': '10 ' },
            {  'price-value': '3.00' },
            {  'discount-multiplier-value': '1.000' },
            {  'net-price-value': '3.00' },
            {  'labor-hours-value': '1.000' },
            {  'total-price-value': '30.00' },
            {  'total-labor-value': '10.000' }
        ])
    })

    it('Test 6 - ensure that images are displayed for all the items', ()=>{
        expect(pricedItemsPage.getNumberOfMaterailImages()).toEqual(2);
    })

    it('Test 7 - ensure that correct image is displayed for Material', ()=>{
        pricedItemsPage.getAllMaterialImages().then((materialImages)=>{
            expect(materialImages).toEqual([browser.baseUrl + '/assets/images/material_icon_abs.png',browser.baseUrl + '/assets/images/material_icon_abs.png'])
        })
    })

    it('Test 8 - ensure that "System" grid cell is not editable', ()=>{
        pricedItemsPage.isGridCellEditable(0,"system-value").then((gridCellIsEditable)=>{
            expect(gridCellIsEditable).toBe(false);
        })
    })    

    it('Test 9 - ensure that new value can be entered for "Discount Multiplier"', ()=>{
        pricedItemsPage.enterNewValueInGridCell(1,"discount-multiplier-value",'9.99');
        pricedItemsPage.clickOutsideOfGridCell();
        expect(pricedItemsPage.getRequiredCellValue(1, "discount-multiplier-value")).toEqual('9.990')
    })

    it('Test 10 - ensure that new value can be entered for "Net price"', ()=>{
        pricedItemsPage.enterNewValueInGridCell(1,"net-price-value",'9');
        pricedItemsPage.clickOutsideOfGridCell();
        expect(pricedItemsPage.getRequiredCellValue(1, "net-price-value")).toEqual('9.00')
    })

    it('Test 11 - ensure that correct row is selected when select row is checked', ()=>{
        pricedItemsPage.selectSelectRowCheckbox(0);
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(['true','false']);
    })

    it('Test 12 - ensure that all rows are selected when select all rows is checked', ()=>{
        pricedItemsPage.selectSelectAllRowsCheckbox();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(['true','true']);
    })

    it('Test 13 - ensure that all rows are de-selected when select all rows is unchecked', ()=>{
        pricedItemsPage.selectSelectAllRowsCheckbox();
        expect(pricedItemsPage.isSelectRowCheckboxSelected()).toEqual(['false','false']);
    })
});