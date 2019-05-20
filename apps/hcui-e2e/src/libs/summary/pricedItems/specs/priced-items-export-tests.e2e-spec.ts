import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { exportSelectedRows, deleteExistingExcelFiles } from "../utils/export-helper.util";
import { EstimatesPage } from "../../../estimates/pages/estimates.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const Excel = require('exceljs');
const dateFormat = require('dateformat');
const pricedItemsData = require('../../../../../test-data/data.json');

describe('Priced Items - Export Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItemsGridTests');
    const workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const rowIndexes: number[] = [0, 1];

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();

        return exportSelectedRows(...rowIndexes).then((fileName) => {
            return workbook.xlsx.readFile(fileName).then(() => {
                worksheet = workbook.getWorksheet(1);
            });
        });
    })

    afterAll(() => {
        deleteAllEstimates();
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
                expect(worksheet.getRow(rowIndex + 2).getCell(cellIndex).value.toString()).toEqual(pricedItemsData[rowIndex + 2][cellIndex]);
            }
        })
    })
});