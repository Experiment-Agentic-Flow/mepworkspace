import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser, promise } from "protractor";
import { exportSelectedRows, getGroupRowHeading } from "../utils/export-helper.util";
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
    const rowIndexes: number[] = [0, 1, 6, 18, 19];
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
        
        pricedItemsPage.expandGroup('Domestic hot water');
        pricedItemsPage.expandGroup('Cold water,Steel');
        pricedItemsPage.expandGroup('Domestic hot water,Copper (Sweat)')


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
            expect(worksheet.rowCount).toEqual(12);
        })
        
    })

    it('Test 2 - ensure that correct number of columns are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            expect(worksheet.columnCount).toEqual(12);
        })
    })

    it('Test 3 - ensure that correct columns are displayed in exported file', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
                expect(worksheet.getRow(1).getCell(cellIndex).value).toEqual(pricedItemsData[0][cellIndex + 2]);
            }
        })
    })

    it('Test 4 - ensure that correct group row headings are displayed in exported file', () => {
        getGroupRowHeading(fileName).then((groupRowHeadings)=>{
            for(let dataIndex = 0; dataIndex < groupRowHeadings.length; dataIndex++){
                expect(groupRowHeadings[dataIndex]).toEqual(pricedItemsData[1][dataIndex]);
            }
        })
    })


    it('Test 5 - ensure that correct total price summary is displayed for group header rows', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            const totalPriceSummaryForGroupRows : number[] = [];
            let totalPriceSummary =0;
            let totalPrice = 0;
            for(let excelRowIndex=2; excelRowIndex <= worksheet.rowCount; excelRowIndex++){
                while(worksheet.getRow(excelRowIndex).getCell(2).toString() === ''){
                    totalPriceSummary = worksheet.getRow(excelRowIndex).getCell(11).value;
                    totalPriceSummaryForGroupRows.push(totalPriceSummary);
                    excelRowIndex++;
                    if(worksheet.getRow(excelRowIndex).getCell(2).toString() === ''){
                        totalPriceSummary = worksheet.getRow(excelRowIndex).getCell(11).value;
                        totalPriceSummaryForGroupRows.push(totalPriceSummary);
                        excelRowIndex++;
                        continue;
                    }
                    while(worksheet.getRow(excelRowIndex).getCell(2).toString() !== ''){
                        totalPrice = totalPrice + worksheet.getRow(excelRowIndex).getCell(11).value;
                        excelRowIndex++;
                        continue;
                    }
                    totalPriceSummaryForGroupRows.forEach((totalPriceSummaryForGroupRow)=>{
                        expect(totalPriceSummaryForGroupRow).toEqual(totalPrice);
                    })
                    break;
                }
                totalPriceSummary =0;
                totalPrice = 0;
            }
        })
    })

    it('Test 6 - ensure that correct total labor summary is displayed for group header rows', () => {
        workbook.xlsx.readFile(fileName).then(() => {
            const worksheet = workbook.getWorksheet(1);
            const totalLaborSummaryForGroupRows : number[] = [];
            let totalLaborSummary =0;
            let totalLabor = 0;
            for(let excelRowIndex=2; excelRowIndex <= worksheet.rowCount; excelRowIndex++){
                while(worksheet.getRow(excelRowIndex).getCell(2).toString() === ''){
                    totalLaborSummary = worksheet.getRow(excelRowIndex).getCell(12).value;
                    totalLaborSummaryForGroupRows.push(totalLaborSummary);
                    excelRowIndex++;
                    if(worksheet.getRow(excelRowIndex).getCell(2).toString() === ''){
                        totalLaborSummary = worksheet.getRow(excelRowIndex).getCell(12).value;
                        totalLaborSummaryForGroupRows.push(totalLaborSummary);
                        excelRowIndex++;
                        continue;
                    }
                    while(worksheet.getRow(excelRowIndex).getCell(2).toString() !== ''){
                        totalLabor = totalLabor + worksheet.getRow(excelRowIndex).getCell(12).value;
                        excelRowIndex++;
                        continue;
                    }
                    totalLaborSummaryForGroupRows.forEach((totalPriceSummaryForGroupRow)=>{
                        expect(totalPriceSummaryForGroupRow).toEqual(totalLabor);
                    })
                    break;
                }
                totalLaborSummary =0;
                totalLabor = 0;
            }
        })
    })

    it('Test 7 - ensure that correct data rows are displayed in exported file', () => {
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
});