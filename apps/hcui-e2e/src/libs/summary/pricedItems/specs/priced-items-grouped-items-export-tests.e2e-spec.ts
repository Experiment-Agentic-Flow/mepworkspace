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
const allGridValues = [];

describe('Priced Items - Grid Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimatesPage = new EstimatesPage();
    const workbook = new Excel.Workbook();
    const rowIndexes: number[] = [0, 1,]; //18, //19];
    const estimateName = 'PricedItemsGridTests' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        //estimatesPage.clickOnEstimate(estimateName);
        secondaryNavigationPage.clickSummaryLink();

        pricedItemsPage.dragAndDropColumnHeaderToGroupByArea(PricedItemsGridColumns.System);
        pricedItemsPage.expandGroup(PricedItemsGridColumns.System, 'Chilled water');
        
        const allCellValuesInGrid : promise.Promise<{ [prop: string]: string }[]>[] = []
        rowIndexes.forEach((rowIndex)=>{
            allCellValuesInGrid.push(pricedItemsPage.getAllCellValuesForRow111(rowIndex));
        });

        return Promise.all(allCellValuesInGrid).then(allValues => {
            this.allGridValues = allValues;
            const firstRowFirstCol = allValues[0][1];
        }).then(() => {
            return exportSelectedRows(...rowIndexes).then((filePath) => {
                fileName = filePath;
            });
        });
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that correct number of rows are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            expect(worksheet.rowCount).toEqual(4);
        })
    })

    it('Test 2 - ensure that correct number of columns are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            expect(worksheet.columnCount).toEqual(13);
        })
    })

    it('Test 3 - ensure that correct row headings are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
                expect(worksheet.getRow(1).getCell(cellIndex).value).toEqual(pricedItemsData[0][cellIndex + 1]);
            }
        })
    })

    it('Test 4 - ensure that correct group header row and data is displayed', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            expect(worksheet.getRow(2).getCell(1).toString()).toEqual('System: Chilled water');
            expect(worksheet.getRow(2).getCell(12).toString()).toEqual('15.00');
            expect(worksheet.getRow(2).getCell(13).toString()).toEqual('10.000');
        })
    })

    it('Test 5 - ensure that correct data rows are displayed in exported file', () => {
        rowIndexes.forEach((rowIndex) => {
          
                workbook.xlsx.readFile(fileName).then(() => {
                    const worksheet = workbook.getWorksheet(1);

                    for (let cellIndex = 0; cellIndex <= worksheet.columnCount; cellIndex++) {
                        rowIndex = rowIndex + 3;
                        for(let gridCellIndex=0; gridCellIndex<=12; gridCellIndex++){
                            console.log(worksheet.getRow(4).getCell(cellIndex+1).toString())
                            allGridValues[0][cellIndex].then((value)=>{
                                console.log('app values = '+value)
                            })
                            
                           //expect(worksheet.getRow(4).getCell(cellIndex+1).toString()).toEqual(allGridValues[0][cellIndex]);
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