import { login } from "../../../../authenticate/utils/login-helper.util";
import { deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { exportUnselectedRows } from "../../utils/export-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";

const Excel = require('exceljs');

describe('Spec15 - BOM - Export Tests', () => {
    const estimateName = generateUniqueName('BOMExportTests');
    let workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const drawingName = 'E1.1 - Trimble WCO';

    const exportedColumnsArray = [
        "Item Type",
        "Catalog Number",
        "Item Description",
        "Size",
        "Manufacturer",
        "Supplier",
        "Quantity",
        " Price ($)",
        " Price Unit",
        " Discount Multiplier",
        "Net Price ($)",
        "Labor (hrs)",
        "Price / Labor unit",
        "Total Price ($)",
        " Total Labor (hrs)"
    ]

    const dataArray = [
        {
            id: '0',
            fittingEntryId: '121',
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 134.00,
            unitPrice: 2999.99,
            discountMultiplier: 1,
            unitLabor: 1.027,
            drawingName: 'E1.1 - Trimble WCO',
            netPrice: 2999.99
        },
        {
            id: '1',
            fittingEntryId: '121',
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 233.00,
            unitPrice: 2999.99,
            discountMultiplier: 1,
            unitLabor: 1.027,
            drawingName: 'E1.1 - Trimble WCO',
            netPrice: 2999.99
        },
        {
            id: '2',
            fittingEntryId: '121',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129.00,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1,
            drawingName: 'E1.1 - Trimble WCO'
        },
        {
            id: '3',
            fittingEntryId: "122",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '3/4',
            quantity: 926.00,
            unitPrice: 8.60,
            unitLabor: 0.052,
            discountMultiplier: 1.000,
            netPrice: 8.60,
        },
        {
            id: '4',
            fittingEntryId: "123",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Wrot Copper',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'PC607 90 Elbow PxP',
            sizeId: '1',
            quantity: 0,
            unitPrice: 0.00,
            unitLabor: 0.000,
            discountMultiplier: 0,
            netPrice: 0.00,
        },
    ]

    beforeAll(async (done) => {
        await login();
        await seeder.setEstimateUpAndUploadTakeoff(estimateName, [drawingName], [dataArray]);
        await browser.refresh();
        await takeoffPage.navigateToSummaryPage();

        const fileName = await exportUnselectedRows();
        workbook = await workbook.xlsx.readFile(fileName);
        worksheet = await workbook.getWorksheet(1);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that correct number of rows are displayed in exported file', async () => {
        await browser.sleep(5000);
        expect(worksheet.rowCount).toEqual(4);
    })

    it('Test02 ensure that correct number of columns are displayed in exported file', async () => {
        expect(worksheet.columnCount).toEqual(15);
    })

    it('Test03 ensure that correct column headings are displayed in exported file', async () => {
        for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
            expect(await worksheet.getRow(1).getCell(cellIndex).value).toEqual(exportedColumnsArray[cellIndex-1]);
        }
    })

    it('Test04 ensure that discount multiplier in exported file is null when list price is 0 - row 3', async () => {
        expect(await worksheet.getRow(2).getCell(8).value).toEqual(dataArray[3].unitPrice);
        expect(await worksheet.getRow(3).getCell(9).value).toEqual(null);
    })

    it('Test05 ensure that row values are correct in exported file - row 1', () => {
        expect(worksheet.getRow(2).getCell(1).value).toEqual(dataArray[3].itemType);
        expect(worksheet.getRow(2).getCell(2).value).toEqual(null);
        expect(worksheet.getRow(2).getCell(3).value).toEqual(dataArray[3].itemName);
        expect(worksheet.getRow(2).getCell(4).value).toEqual(dataArray[3].sizeId);
        expect(worksheet.getRow(2).getCell(6).value).toEqual(null);
        expect(worksheet.getRow(2).getCell(7).value).toEqual(dataArray[3].quantity);
        expect(worksheet.getRow(2).getCell(8).value).toEqual(dataArray[3].unitPrice);
        expect(worksheet.getRow(2).getCell(9).value).toEqual(null);
        expect(worksheet.getRow(2).getCell(10).value).toEqual(dataArray[3].discountMultiplier);
        expect(worksheet.getRow(2).getCell(11).value).toEqual(dataArray[3].netPrice);
        expect(worksheet.getRow(2).getCell(12).value).toEqual(dataArray[3].unitLabor);
        expect(worksheet.getRow(2).getCell(13).value).toEqual(null);
    })
});