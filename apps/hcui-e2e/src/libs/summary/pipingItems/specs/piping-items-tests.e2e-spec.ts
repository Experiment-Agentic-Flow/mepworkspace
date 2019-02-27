import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PipingItemsPage } from "../pages/piping-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";

const dateFormat = require('dateformat');

describe('Piping Items Tests', () => {
    const pipingItemsPage = new PipingItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = 'PipingItemsTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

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
        expect(pipingItemsPage.getNumberOfColumnsInPipingItemsGrid()).toEqual(15);
    })

    it('Test 4 - esnure that all header texts are correct', ()=>{
        pipingItemsPage.getColumnHeadersInPipingItemsGrid().then((headerText)=>{
            expect(headerText).toEqual(['',
            'System',
            'Material',
            'Item Name',
            'Item Type',
            'Manufacturer',
            'Size',
            'Quantity/\nlength',
            'List Price ($)',
            'Quoted %\ndiscount',
            'Quoted net\nprice ($)',
            'Labor',
            'Labor\nadjustment',
            'Price Total',
            'Labor Total'])
        })
    })

    it('Test 5 - ensure that correct grid cell values are displayed', ()=>{
        pipingItemsPage.getAllCellValuesInRequiredRow(0).then((cellText)=>{
            expect(cellText).toEqual(['','Domestic hot water',' Copper (Sweat)','Reducer','Fitting','Elkhart','1/4"','10 ','2.00 ea','100 %','2.00','1 hr','100 %','20','10'])
        })
    })

    it('Test 6 - ensure that correct image is displayed for Material', ()=>{
        pipingItemsPage.getAllMaterialImages().then((materialImages)=>{
            expect(materialImages).toEqual([browser.baseUrl + '/assets/images/material_icon_abs.png',browser.baseUrl + '/assets/images/material_icon_abs.png'])
        })
    })

    it('Test 7 - esnure that "Quoted net price" grid cell is editable', ()=>{
        pipingItemsPage.isGridCellEditable(0,10).then((gridCellIsEditable)=>{
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 8 - esnure that "Quoted % discount" grid cell is editable', ()=>{
        pipingItemsPage.isGridCellEditable(0,9).then((gridCellIsEditable)=>{
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 9 - esnure that "Labor adjustment" grid cell is editable', ()=>{
        pipingItemsPage.isGridCellEditable(0,12).then((gridCellIsEditable)=>{
            expect(gridCellIsEditable).toBe(true);
        })
    })

    it('Test 10 - esnure that "System" grid cell is not editable', ()=>{
        pipingItemsPage.isGridCellEditable(0,1).then((gridCellIsEditable)=>{
            expect(gridCellIsEditable).toBe(false);
        })
    })

    it('Test 11 - ensure that new value can be entered for "Quoted net price"', ()=>{
        pipingItemsPage.enterNewValueInEditInputBoxOfRequiredGridCell(1,10,'10');
        pipingItemsPage.getAllCellValuesInRequiredRow(1).then((cellText)=>{
            expect(cellText[10]).toEqual('10.00');
        })
    })

    it('Test 12 - ensure that new value can be entered for "Quoted discount"', ()=>{
        pipingItemsPage.enterNewValueInEditInputBoxOfRequiredGridCell(1,9,'50');
        pipingItemsPage.getAllCellValuesInRequiredRow(1).then((cellText)=>{
            expect(cellText[9]).toEqual('50 %');
        })
    })

    it('Test 13 - ensure that new value can be entered for "Labor adjustment"', ()=>{
        pipingItemsPage.enterNewValueInEditInputBoxOfRequiredGridCell(1,12,'25');
        pipingItemsPage.getAllCellValuesInRequiredRow(1).then((cellText)=>{
            expect(cellText[12]).toEqual('25 %');
        })
    })

    it('Test 14 - ensure that correct row is selected when select row is checked', ()=>{
        pipingItemsPage.selectSelectRowCheckbox(0);
        expect(pipingItemsPage.isSelectRowCheckboxSelected()).toEqual(['true','false']);
    })

    it('Test 15 - ensure that all rows are selected when select all rows is checked', ()=>{
        pipingItemsPage.selectSelectAllRowsCheckbox();
        expect(pipingItemsPage.isSelectRowCheckboxSelected()).toEqual(['true','true']);
    })

    it('Test 16 - ensure that all rows are de-selected when select all rows is unchecked', ()=>{
        pipingItemsPage.selectSelectAllRowsCheckbox();
        expect(pipingItemsPage.isSelectRowCheckboxSelected()).toEqual(['false','false']);
    })

});