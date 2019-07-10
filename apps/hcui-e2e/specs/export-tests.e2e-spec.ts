import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { exportSelectedRows, deleteExistingExcelFiles } from "../../../common_e2e_files/utils/export-helper.util";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { formatNumber } from "@angular/common";

const Excel = require('exceljs');
const dateFormat = require('dateformat');
const pricedItemsData = require('../../../common_e2e_files/test-data/data.json');

describe('Priced Items - Export Tests', () => {
    const estimateName = generateUniqueName('PricedItemsGridTests');
    const workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const rowIndexes: number[] = [0, 1];
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const drawingFileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();

    beforeAll(async () => {
        await seeder.login(
            process.env.E2E_USER_NAME, process.env.E2E_USER_PWD);

        await seeder.chooseCustomer(process.env.E2E_USER_CUSTOMER_ID);

        await seeder.seedData(
            estimateName,
            '0000001',
            //'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + drawingFileName,
            '../../../common_e2e_files/pdfs' + drawingFileName,
            takeoffData);

        loginIfUserIsNotAlreadyLoggedIn();
        estimatesPage.clickOnEstimate(estimateName);
        takeoffPage.clickDropDownChevron();
        takeoffPage.clickSummaryLink();


        return await exportSelectedRows(...rowIndexes).then(async (fileName) => {
            return await workbook.xlsx.readFile(fileName).then(() => {
                worksheet = workbook.getWorksheet(1);
            });
        });
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that sub-menu is displayed when clicked on Export button', () => {
        pricedItemsPage.clickExportButton();
        expect(pricedItemsPage.isSubMenuDisplayed()).toBe(true);
    })

    it('Test 2 - ensure that correct number of rows are displayed in exported file', () => {
        expect(worksheet.rowCount).toEqual(3);
    })

    it('Test 3 - ensure that correct number of columns are displayed in exported file', () => {
        expect(worksheet.columnCount).toEqual(14);
    })

    it('Test 4 - ensure that correct column headings are displayed in exported file', () => {
        for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
            expect(worksheet.getRow(1).getCell(cellIndex).value).toEqual(pricedItemsData[0][cellIndex]);
        }
    })

    it('Test 5 - ensure that correct data rows are displayed in exported file', () => {
        rowIndexes.forEach((rowIndex) => {
            for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
                if(cellIndex === 13){
                    if(worksheet.getRow(rowIndex + 2).getCell(cellIndex).value.toString().length > 6){
                        expect(formatNumber(worksheet.getRow(rowIndex + 2).getCell(cellIndex).value,'en-US','1.2-2').replace(',','')).toEqual(pricedItemsData[rowIndex + 2][cellIndex].toString());
                        rowIndex++;
                        cellIndex++;
                    }
                }else{
                    expect(worksheet.getRow(rowIndex + 2).getCell(cellIndex).value).toEqual(pricedItemsData[rowIndex + 2][cellIndex]);
                }
            }
        })
    })
});