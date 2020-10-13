import { login } from "../../../../authenticate/utils/login-helper.util";
import { deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { exportSelectedRows } from "../../utils/export-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";

const Excel = require('exceljs');

describe('Spec11 - Ungrouped Priced Items - Export Tests', () => {
    const estimateName = generateUniqueName('UngroupedPricedItemsExportTests');
    let workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const drawingFileName = 'E1.1 - Trimble WCO';
    const localisation = 'en-US';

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
            fittingEntryId: "251",
            systemName: 'Chilled Water (Return)',
            catalogNumber: null,
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            vendor: null,
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189,
            unitPrice: 6.54,
            unitLabor: 0.045,
            discountMultiplier: 1.000,
            netPrice: 6.54,
            pricePer: null,
        },
        {
            id: '1',
            fittingEntryId: "251",
            systemName: 'Chilled Water (Return)',
            catalogNumber: null,
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            vendor: null,
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 193,
            unitPrice: 6.54,
            unitLabor: 0.045,
            discountMultiplier: 1.000,
            netPrice: 6.54,
            pricePer: null,
        },
        {
            id: '2',
            fittingEntryId: "252",
            systemName: 'Chilled Water (Return)',
            catalogNumber: null,
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            vendor: null,
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 0,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99,
            pricePer: null,
        },
        {
            id: '3',
            fittingEntryId: "253",
            systemName: 'Chilled Water (Return)',
            catalogNumber: null,
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            vendor: null,
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 56,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.000,
            pricePer: null,
        },
    ]

    beforeAll(async (done) => {
        await login();
        await seeder.setEstimateUpAndUploadTakeoff(estimateName, [drawingFileName], [dataArray]);
        await browser.refresh();
        await takeoffPage.navigateToSummaryPage();

        const fileName = await exportSelectedRows(0,1,2);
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
            const columnHeading = await worksheet.getRow(1).getCell(cellIndex).value;
            expect(columnHeading).toEqual(exportedColumnsArray[cellIndex-1]);
        }
    })

    it('Test04 ensure that row values are correct in exported file - row 1', () => {
        const rolledUpQuantity = dataArray[0].quantity + dataArray[1].quantity;

        const totalPrice = formatNumber(rolledUpQuantity * dataArray[0].unitPrice, ''+localisation, '1.2-2');
        const totalLabor = formatNumber(rolledUpQuantity * dataArray[0].unitLabor, ''+localisation, '1.3-3');

        expect(formatNumber(worksheet.getRow(2).getCell(14).value, ''+localisation, '1.2-2')).toEqual(totalPrice);
        expect(formatNumber(worksheet.getRow(2).getCell(15).value, ''+localisation, '1.3-3')).toEqual(totalLabor);
        expect(worksheet.getRow(2).getCell(1).value).toEqual(dataArray[0].itemType);
        expect(worksheet.getRow(2).getCell(2).value).toEqual(dataArray[0].catalogNumber);
        expect(worksheet.getRow(2).getCell(3).value).toEqual(dataArray[0].itemName);
        expect(worksheet.getRow(2).getCell(4).value).toEqual(dataArray[0].sizeId);
        expect(worksheet.getRow(2).getCell(5).value).toEqual(dataArray[0].manufacturerName);
        expect(worksheet.getRow(2).getCell(6).value).toEqual(dataArray[0].vendor);
        expect(worksheet.getRow(2).getCell(7).value).toEqual(rolledUpQuantity);
        expect(worksheet.getRow(2).getCell(8).value).toEqual(dataArray[0].unitPrice);
        expect(worksheet.getRow(2).getCell(9).value).toEqual(null);
        expect(worksheet.getRow(2).getCell(10).value).toEqual(dataArray[0].discountMultiplier);
        expect(worksheet.getRow(2).getCell(11).value).toEqual(dataArray[0].netPrice);
        expect(worksheet.getRow(2).getCell(12).value).toEqual(dataArray[0].unitLabor);
        expect(worksheet.getRow(2).getCell(13).value).toEqual(dataArray[0].pricePer);
        
    })

    it('Test05 ensure that row values are correct in exported file - row 2', () => {
        const totalPrice = formatNumber(dataArray[2].quantity * dataArray[2].unitPrice, ''+localisation, '1.2-2');
        const totalLabor = formatNumber(dataArray[2].quantity * dataArray[2].unitLabor, ''+localisation, '1.3-3');

        expect(formatNumber(worksheet.getRow(3).getCell(14).value, ''+localisation, '1.2-2')).toEqual(totalPrice);
        expect(formatNumber(worksheet.getRow(3).getCell(15).value, ''+localisation, '1.3-3')).toEqual(totalLabor);
        expect(worksheet.getRow(3).getCell(1).value).toEqual(dataArray[2].itemType);
        expect(worksheet.getRow(3).getCell(2).value).toEqual(dataArray[2].catalogNumber);
        expect(worksheet.getRow(3).getCell(3).value).toEqual(dataArray[2].itemName);
        expect(worksheet.getRow(3).getCell(4).value).toEqual(dataArray[2].sizeId);
        expect(worksheet.getRow(3).getCell(5).value).toEqual(dataArray[2].manufacturerName);
        expect(worksheet.getRow(3).getCell(6).value).toEqual(dataArray[2].vendor);
        expect(worksheet.getRow(3).getCell(7).value).toEqual(dataArray[2].quantity);
        expect(worksheet.getRow(3).getCell(8).value).toEqual(dataArray[2].unitPrice);
        expect(worksheet.getRow(3).getCell(9).value).toEqual(null);
        expect(worksheet.getRow(3).getCell(10).value).toEqual(dataArray[2].discountMultiplier);
        expect(worksheet.getRow(3).getCell(11).value).toEqual(dataArray[2].netPrice);
        expect(worksheet.getRow(3).getCell(12).value).toEqual(dataArray[2].unitLabor);
        expect(worksheet.getRow(3).getCell(13).value).toEqual(dataArray[2].pricePer);
    })

    it('Test06 ensure that row values are correct in exported file - row 3', () => {
        const totalPrice = formatNumber(dataArray[3].quantity * dataArray[3].unitPrice, ''+localisation, '1.2-2');
        const totalLabor = formatNumber(dataArray[3].quantity * dataArray[3].unitLabor, ''+localisation, '1.3-3');

        expect(formatNumber(worksheet.getRow(4).getCell(14).value, ''+localisation, '1.2-2')).toEqual(totalPrice);
        expect(formatNumber(worksheet.getRow(4).getCell(15).value, ''+localisation, '1.3-3')).toEqual(totalLabor);
        expect(worksheet.getRow(4).getCell(1).value).toEqual(dataArray[3].itemType);
        expect(worksheet.getRow(4).getCell(2).value).toEqual(dataArray[3].catalogNumber);
        expect(worksheet.getRow(4).getCell(3).value).toEqual(dataArray[3].itemName);
        expect(worksheet.getRow(4).getCell(4).value).toEqual(dataArray[3].sizeId);
        expect(worksheet.getRow(4).getCell(5).value).toEqual(dataArray[3].manufacturerName);
        expect(worksheet.getRow(4).getCell(6).value).toEqual(dataArray[3].vendor);
        expect(worksheet.getRow(4).getCell(7).value).toEqual(dataArray[3].quantity);
        expect(worksheet.getRow(4).getCell(8).value).toEqual(dataArray[3].unitPrice);
        expect(worksheet.getRow(4).getCell(9).value).toEqual(null);
        expect(worksheet.getRow(4).getCell(10).value).toEqual(dataArray[3].discountMultiplier);
        expect(worksheet.getRow(4).getCell(11).value).toEqual(dataArray[3].netPrice);
        expect(worksheet.getRow(4).getCell(12).value).toEqual(dataArray[3].unitLabor);
        expect(worksheet.getRow(4).getCell(13).value).toEqual(dataArray[3].pricePer);
        
    })

    it('Test07 ensure that discount multiplier in exported file is null when list price is 0 - row 3', () => {
        expect(worksheet.getRow(4).getCell(8).value).toEqual(dataArray[3].unitPrice);
        expect(worksheet.getRow(4).getCell(10).value).toEqual(null);
    })
});