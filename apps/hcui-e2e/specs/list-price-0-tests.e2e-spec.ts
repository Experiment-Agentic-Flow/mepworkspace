import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../common_e2e_files/pages/summary/priced-items.page";
import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { exportSelectedRows } from "../../../common_e2e_files/utils/export-helper.util";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";
import { SeedDataUtils } from "../../../common_e2e_files/utils/seed-data.util";
import { takeoffData } from "../../../common_e2e_files/test-data/takeoff-data";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { TakeoffPage } from "../../../common_e2e_files/pages/takeoff/takeoff.page";
import { formatNumber } from "@angular/common";

const Excel = require('exceljs');

describe('Priced Items - List price = 0 tests', () => {
    const estimateName = generateUniqueName('PricedItems0ListPriceTests');
    const workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const rowIndexes: number[] = [7];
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

        loginIfUserIsNotAlreadyLoggedIn();
        estimatesPage.clickOnEstimate(estimateName);
        takeoffPage.clickDropDownChevron();
        takeoffPage.clickSummaryLink();

        return await exportSelectedRows(...rowIndexes).then(async(fileName) => {
            return await workbook.xlsx.readFile(fileName).then(() => {
                worksheet = workbook.getWorksheet(1);
            });
        });
    });

    afterAll(() => {
       //deleteAllEstimates();
    });

    it('Test 1 - ensure that discount multiplier is blank when list price is 0', () => {
        expect(pricedItemsPage.getAllCellValuesForRow(7)).toEqual([
            takeoffData[7].systemName.toString(),
            takeoffData[7].materialName.toString(),
            takeoffData[7].itemType.toString(),
            takeoffData[7].itemName.toString(),
            takeoffData[7].sizeId.toString(),
            takeoffData[7].manufacturerName,
            '12 ',
            formatNumber(takeoffData[7].unitPrice,'en-US','1.2-2'),
            '',
            formatNumber(takeoffData[7].netPrice,'en-US','1.2-2'),
            formatNumber(takeoffData[7].unitLabor,'en-US','1.3-3'),
            formatNumber(takeoffData[7].priceTotal,'en-US','1.2-2'),
            formatNumber(takeoffData[7].laborTotal,'en-US','1.3-3')])
    })

    it('Test 2 - ensure that discount multiplier is blank in exported file when list price is 0', () => {
        expect(worksheet.getRow(2).getCell(10).value).toEqual(null);
    })

    it('Test 3 - ensure that discount multiplier is not editable when list price is 0', () => {
        pricedItemsPage.isGridCellEditable(7, PricedItemsGridColumns.DiscountMultiplier).then((gridCellEditable) => {
            expect(gridCellEditable).toBe(false);
        })
    })

    it('Test 4 - ensure that when bulk update discount multiplier is not applied to 0 priced items', () => {
        pricedItemsPage.selectAllRows();
        pricedItemsPage.applyDiscountMultiplierButton.click();
        pricedItemsPage.enterNewDiscountMultiplier('11');
        pricedItemsPage.changeMultiplierButton.click();
        expect(pricedItemsPage.getAllCellValuesForRow(7)).toEqual([
            takeoffData[7].systemName.toString(),
            takeoffData[7].materialName.toString(),
            takeoffData[7].itemType.toString(),
            takeoffData[7].itemName.toString(),
            takeoffData[7].sizeId.toString(),
            takeoffData[7].manufacturerName,
            '12 ',
            formatNumber(takeoffData[7].unitPrice,'en-US','1.2-2'),
            '',
            formatNumber(takeoffData[7].netPrice,'en-US','1.2-2'),
            formatNumber(takeoffData[7].unitLabor,'en-US','1.3-3'),
            formatNumber(takeoffData[7].priceTotal,'en-US','1.2-2'),
            formatNumber(takeoffData[7].laborTotal,'en-US','1.3-3')])
    })
})