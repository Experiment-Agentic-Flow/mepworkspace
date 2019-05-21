import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { exportSelectedRows, deleteExistingExcelFiles } from "../utils/export-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../utils/seed-data.util";
import { takeoffData } from "../../../../../test-data/takeoff-data";
import { TakeoffPage } from "../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";

const Excel = require('exceljs');
const dateFormat = require('dateformat');
const pricedItemsData = require('../../../../../test-data/data.json');

describe('Priced Items - Export Tests', () => {
    const estimateName = generateUniqueName('PricedItemsGridTests');
    const workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const exportRows: number[] = [0, 1];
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
            'C:\\source\\mepworkspace\\apps\\hcui-e2e\\test-data\\pdf-drawings\\' + drawingFileName,
            takeoffData);

        await loginIfUserIsNotAlreadyLoggedIn();
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickDropDownChevron();
        await takeoffPage.clickSummaryLink();
        await pricedItemsPage.sortByColumn(PricedItemsGridColumns.ItemDescription);


        return await exportSelectedRows(...exportRows).then(async (fileName) => {
            return await workbook.xlsx.readFile(fileName).then(() => {
                worksheet = workbook.getWorksheet(1);
            });
        });
    })

    afterAll(() => {
        //deleteAllEstimates();
    })

    it('Test 1 - ensure that sub-menu is displayed when clicked on Export button', () => {
        browser.sleep(5000)
        pricedItemsPage.clickExportButton();
        expect(pricedItemsPage.isSubMenuDisplayed()).toBe(true);
    })

    it('Test 2 - ensure that correct number of rows are displayed in exported file', () => {
        expect(worksheet.rowCount).toEqual(3);
    })

    it('Test 3 - ensure that correct number of columns are displayed in exported file', () => {
        expect(worksheet.columnCount).toEqual(12);
    })

    it('Test 4 - ensure that correct column headings are displayed in exported file', () => {
        for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
            expect(worksheet.getRow(1).getCell(cellIndex).value).toEqual(pricedItemsData[2][cellIndex + 2]);
        }
    })

    it('Test 5 - ensure that correct data rows are displayed in exported file', () => {
        for (let rowIndex = 2, exportedRow = 0; rowIndex <= worksheet.rowCount; rowIndex++ , exportedRow++) {
            for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
                if (cellIndex === 11) {
                    if (worksheet.getRow(rowIndex).getCell(cellIndex).value.toString().length > 6) {
                        expect(formatNumber(worksheet.getRow(rowIndex).getCell(cellIndex).value, 'en-US', '1.2-2').replace(',', '')).toEqual(pricedItemsData[exportedRow][cellIndex].toString());
                        rowIndex++;
                        cellIndex++;
                    }
                } else {
                    if (worksheet.getRow(rowIndex).getCell(cellIndex).value === null)
                        expect('').toEqual(pricedItemsData[exportedRow][cellIndex]);
                    else
                        expect(worksheet.getRow(rowIndex).getCell(cellIndex).value).toEqual(pricedItemsData[exportedRow][cellIndex]);
                }
            }
        }
    })
});