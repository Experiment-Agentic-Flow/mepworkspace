import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../pages/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { calculateMaterialTotal, isCorrectMaterialTotalDisplayed } from "../utils/calculations-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { exportSelectedRows } from "../utils/export-helper.util";

const Excel = require('exceljs');

describe('Priced Items - List price = 0 tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('PricedItems0ListPriceTests');
    const workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const rowIndexes: number[] = [20];

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        secondaryNavigationPage.clickSummaryLink();

        return exportSelectedRows(...rowIndexes).then((fileName) => {
            return workbook.xlsx.readFile(fileName).then(() => {
                worksheet = workbook.getWorksheet(1);
            });
        });
    });

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that discount multiplier is blank when list price is 0', () => {
        expect(pricedItemsPage.getAllCellValuesForRow(20)).toEqual([
            'Domestic hot water',
             ' Copper (Sweat)' ,
             'Fitting' ,
             '90 Elbow' ,
             '1/2"' ,
             'Elkhart' ,
             '17 ft' ,
             '0.00' ,
             '' ,
             '5.00' ,
             '1.000' ,
             '85.00' ,
             '17.000' ])
    })

    it('Test 2 - ensure that discount multiplier is blank in exported file when list price is 0', () => {
        expect(worksheet.getRow(21).getCell(10).value).toEqual(null);
    })

    it('Test 3 - ensure that discount multiplier is not editable when list price is 0', () => {
        pricedItemsPage.isGridCellEditable(20, PricedItemsGridColumns.DiscountMultiplier).then((gridCellEditable) => {
            expect(gridCellEditable).toBe(false);
        })
    })

    it('Test 4 - ensure that when bulk update discount multiplier is not applied to 0 priced items', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier('11');
        pricedItemsPage.changeMultiplierButton.click();
        expect(pricedItemsPage.getAllCellValuesForRow(20)).toEqual([
            'Domestic hot water',
             ' Copper (Sweat)' ,
             'Fitting' ,
             '90 Elbow' ,
             '1/2"' ,
             'Elkhart' ,
             '17 ft' ,
             '0.00' ,
             '' ,
             '5.00' ,
             '1.000' ,
             '85.00' ,
             '17.000' ])
    })
})