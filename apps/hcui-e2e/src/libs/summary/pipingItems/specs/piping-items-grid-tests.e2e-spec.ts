import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PipingItemsPage } from "../pages/piping-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";

const dateFormat = require('dateformat');

describe('Piping Items - Grid Tests', () => {
    const pipingItemsPage = new PipingItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PipingItemsGridTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
    })

    afterAll(()=>{
        deleteAllEstimates();
    })

    it('Test 1 - ensure that only one header row is displayed', ()=>{
        expect(pipingItemsPage.getNumberOfRowsInPipingItemsHeadersTable()).toEqual(1);
    })

    it('Test 2 - ensure that correct number of rows are displayed in piping items data table', ()=>{
        expect(pipingItemsPage.getNumberOfDisplayedRowsInPipingItemsDataTable()).toEqual(2);
    })

    it('Test 3 - ensure that correct number of columns are  displayed in piping items table', ()=>{
        expect(pipingItemsPage.getNumberOfColumnsInPipingItemsGrid()).toEqual(14);
    })

    it('Test 4 - esnure that all header texts are correct', ()=>{
        pipingItemsPage.getColumnHeadersInPipingItemsGrid().then((headerText)=>{
            expect(headerText).toEqual(['',
            'System',
            'Item Description',
            'Item Type',
            'Size',
            'Manufacturer',
            'Quantity',
            'Price ($)',
            'Discount\nMultiplier',
            'Net\nPrice ($)',
            'Labor\n(hrs)',
            'Labor\nFactor',
            'Total\nPrice ($)',
            'Total\nLabor (hrs)'])
        })
    })

    it('Test 5 - ensure that correct grid cell values are displayed', ()=>{
        expect(pipingItemsPage.getAllCellValuesForRow(0)).toEqual([
            { null : '' } ,
            {  'system-value': 'Domestic hot water' },
            {  'item-description-value':'Reducer' },
            {  'item-type-value':'Fitting' },
            {  'size-value':'1/4"' },
            {  'manufacturer-value':'Elkhart' },
            {  'quantity-value': '10 ' },
            {  'price-value': '2.00' },
            {  'discount-multiplier-value': '0.80' },
            {  'net-price-value': '2.00' },
            {  'labor-value': '1.000' },
            {  'labor-factor-value': '1.000' },
            {  'total-price-value': '16.00' },
            {  'total-labor-value': '10.000' }
        ])
    })

    /*it('Test 6 - ensure that correct image is displayed for Material', ()=>{
        pipingItemsPage.getAllMaterialImages().then((materialImages)=>{
            expect(materialImages).toEqual([browser.baseUrl + '/assets/images/material_icon_abs.png',browser.baseUrl + '/assets/images/material_icon_abs.png'])
        })
    })*/

    it('Test 7 - ensure that "System" grid cell is not editable', ()=>{
        pipingItemsPage.isGridCellEditable(0,"system-value").then((gridCellIsEditable)=>{
            expect(gridCellIsEditable).toBe(false);
        })
    })    

    it('Test 8 - ensure that new value can be entered for "Discount Multiplier"', ()=>{
        pipingItemsPage.enterNewValueInGrdiCell(1,"discount-multiplier-value",'9.99');
        pipingItemsPage.clickOutsideOfGrdiCell();
        expect(pipingItemsPage.getRequiredCellValue(1, "discount-multiplier-value")).toEqual('9.99')
    })

    it('Test 9 - ensure that new value can be entered for "Net price"', ()=>{
        pipingItemsPage.enterNewValueInGrdiCell(1,"net-price-value",'9');
        pipingItemsPage.clickOutsideOfGrdiCell();
        expect(pipingItemsPage.getRequiredCellValue(1, "net-price-value")).toEqual('9.00')
    })

    it('Test 10 - ensure that correct row is selected when select row is checked', ()=>{
        pipingItemsPage.selectSelectRowCheckbox(0);
        expect(pipingItemsPage.isSelectRowCheckboxSelected()).toEqual(['true','false']);
    })

    it('Test 11 - ensure that all rows are selected when select all rows is checked', ()=>{
        pipingItemsPage.selectSelectAllRowsCheckbox();
        expect(pipingItemsPage.isSelectRowCheckboxSelected()).toEqual(['true','true']);
    })

    it('Test 12 - ensure that all rows are de-selected when select all rows is unchecked', ()=>{
        pipingItemsPage.selectSelectAllRowsCheckbox();
        expect(pipingItemsPage.isSelectRowCheckboxSelected()).toEqual(['false','false']);
    })
});