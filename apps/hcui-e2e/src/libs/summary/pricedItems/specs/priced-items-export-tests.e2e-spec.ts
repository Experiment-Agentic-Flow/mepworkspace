import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { exportSelectedRows } from "../utils/export-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const Excel = require('exceljs');
const dateFormat = require('dateformat');
const pricedItemsData = require('../../../../../test-data/data.json');
let fileName = '';

describe('Priced Items - Export Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsGridTests');
    const workbook = new Excel.Workbook();
    const rowIndexes: number[] = [0, 2]; 

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();
        return exportSelectedRows(...rowIndexes).then((filePath) => {
            fileName = filePath;
        })
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that sub-menu is displayed when clicked on Export button', () => {
        pricedItemsPage.clickExportButton();
        expect(pricedItemsPage.isSubMenuDisplayed()).toBe(true);
    })

    it('Test 2 - ensure that correct number of rows are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            expect(worksheet.rowCount).toEqual(3);
        })
    })

    it('Test 3 - ensure that correct number of columns are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            expect(worksheet.columnCount).toEqual(14);
        })
    })

    it('Test 4 - ensure that correct row headings are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
                expect(worksheet.getRow(1).getCell(cellIndex).value).toEqual(pricedItemsData[0][cellIndex]);
            }
        })
    })

    it('Test 5 - ensure that correct data rows are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            rowIndexes.forEach((rowIndex)=>{
                for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {                    
                    if(rowIndex === 0){
                        expect(worksheet.getRow(rowIndex+2).getCell(cellIndex).value).toEqual(pricedItemsData[rowIndex+1][cellIndex]);
                    }else {
                        expect(worksheet.getRow(rowIndex+1).getCell(cellIndex).value).toEqual(pricedItemsData[rowIndex+1][cellIndex]);
                    }                    
                }
            })
        })
    })



    /*it('Test 6 - ensure that correct data rows are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            for (let rowIndex = 1; rowIndex <= worksheet.rowCount; rowIndex++) {
                for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
                    pricedItemsPage.getRequiredCellValue(rowIndex, PricedItemsGridColumns[colIndex]).then((cellValues)=>{
                        console.log(JSON.stringify(cellValues));
                    })
                }                
            }
        })
    })*/

    
});