import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser, promise } from "protractor";
import { exportSelectedRows } from "../utils/export-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";

const Excel = require('exceljs');
const dateFormat = require('dateformat');
const pricedItemsData = require('../../../../../test-data/data.json');
let fileName = '';
let allGridValues = [];

describe('Priced Items - Grid Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimatesPage = new EstimatesPage();
    const workbook = new Excel.Workbook();
    const rowIndexes: number[] = [0, 1, 6]; //18, //19];
    const estimateName = 'PricedItemsGridTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        //estimatesPage.clickOnEstimate(estimateName);
        secondaryNavigationPage.clickSummaryLink();

        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
        pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.Material);
        pricedItemsPage.expandGroup('Chilled water');
        pricedItemsPage.expandGroup('Chilled water,Cast Iron (Weld)');
        pricedItemsPage.expandGroup('Cold water');
        pricedItemsPage.expandGroup('Cold water,Copper (Sweat)');

        const allCellValuesInGrid: promise.Promise<{ [prop: string]: string }[]>[] = []
        rowIndexes.forEach((rowIndex) => {
            allCellValuesInGrid.push(pricedItemsPage.getAllCellValuesForRow(rowIndex));
        });

        return Promise.all(allCellValuesInGrid).then(allValues => {
            allGridValues = allValues;
        }).then(() => {
            return exportSelectedRows(...rowIndexes).then((filePath) => {
                fileName = filePath;
            });
        });
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that correct number of rows are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            expect(worksheet.rowCount).toEqual(8);
        })
        
    })

    it('Test 2 - ensure that correct number of columns are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            expect(worksheet.columnCount).toEqual(12);
        })
    })

    it('Test 3 - ensure that correct row headings are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
                expect(worksheet.getRow(1).getCell(cellIndex).value).toEqual(pricedItemsData[0][cellIndex + 2]);
            }
        })
    })

    it('Test 4 - ensure that correct group header row and data is displayed', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            expect(worksheet.getRow(2).getCell(1).toString()).toEqual('System: Chilled water');
            expect(worksheet.getRow(2).getCell(11).toString()).toEqual('15.00');
            expect(worksheet.getRow(2).getCell(12).toString()).toEqual('10.000');
            expect(worksheet.getRow(3).getCell(1).toString()).toEqual('Material: Cast Iron (Weld)');
            expect(worksheet.getRow(3).getCell(11).toString()).toEqual('15.00');
            expect(worksheet.getRow(3).getCell(12).toString()).toEqual('10.000');
        })
    })

    it('Test 5 - ensure that correct data rows are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            for (let excelRowIndex = 2, appRowIndex =0; excelRowIndex <= worksheet.rowCount; excelRowIndex++, appRowIndex++) {
                for (let excelColIndex = 1, appColIndex = 0; excelColIndex <= worksheet.columnCount; excelColIndex++ , appColIndex++) {
                    if ((worksheet.columnCount === 13 && excelColIndex === 8) ||
                        (worksheet.columnCount === 12 && excelColIndex === 7) ||
                        (worksheet.columnCount === 11 && excelColIndex === 6) ||
                        (worksheet.columnCount === 10 && excelColIndex === 5)) {
                        excelColIndex++;
                        continue;
                    }  
                    if (worksheet.getRow(excelRowIndex).getCell(2).toString() === '') {
                        excelRowIndex++;
                        continue;
                    }
                    expect(worksheet.getRow(excelRowIndex).getCell(excelColIndex).value.toString()).toEqual(allGridValues[appRowIndex][appColIndex].replace(/^\s+/g, '').replace(/\.?0+$/, '').replace(/ ft$/, "").replace(/\s*$/,""));

                }
            }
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