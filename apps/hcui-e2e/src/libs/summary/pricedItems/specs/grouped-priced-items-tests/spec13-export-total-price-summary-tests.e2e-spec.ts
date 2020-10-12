import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { exportSelectedRows } from "../../utils/export-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";

const Excel = require('exceljs');

describe('Spec13 - Grouped Priced Items - Export and total price summary Tests', () => {
    const estimateName = generateUniqueName('PricedItemsExportTotalPriceSummaryTests');
    const groupingDropDownList = new GroupingDropDownList();
    let workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const exportRows: number[] = [0, 1, 2];
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const drawingName = 'E1.1 - Trimble WCO';
    const localisation = 'en-US';
    let totalPriceForGroup1Row1, totalPriceForGroup1Row2, totalPriceForGroup2Row1 = '';

    const dataArray = [
        {
            id: '0',
            fittingEntryId: '131',
            catalogNumber: null,
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            vendor: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 134.00,
            unitPrice: 2999.99,
            discountMultiplier: 1,
            unitLabor: 1.027,
            drawingName: 'E1.1 - Trimble WCO',
            netPrice: 2999.99,
            pricePer: null,
        },
        {
            id: '1',
            fittingEntryId: '131',
            catalogNumber: null,
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            vendor: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 233.00,
            unitPrice: 2999.99,
            discountMultiplier: 1,
            unitLabor: 1.027,
            drawingName: 'E1.1 - Trimble WCO',
            netPrice: 2999.99,
            pricePer: null,
        },
        {
            id: '2',
            fittingEntryId: '131',
            catalogNumber: null,
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            vendor: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129.00,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1,
            drawingName: 'E1.1 - Trimble WCO',
            netPrice: 2999.99,
            pricePer: null,
        },
        {
            id: '3',
            fittingEntryId: "132",
            catalogNumber: null,
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            vendor: '',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '3/4',
            quantity: 926.00,
            unitPrice: 8.6,
            unitLabor: 0.052,
            discountMultiplier: 1.000,
            netPrice: 8.6,
            pricePer: null,
        },
        {
            id: '4',
            fittingEntryId: '133',
            catalogNumber: null,
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            vendor: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '2',
            quantity: 129.00,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1,
            drawingName: 'E1.1 - Trimble WCO',
            pricePer: null,
        },
    ]

    beforeAll(async (done) => {
        await login();
        await seeder.setEstimateUpAndUploadTakeoff(estimateName, [drawingName], [dataArray]);
        await browser.refresh();
        await takeoffPage.navigateToSummaryPage();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 0);
        await pricedItemsPage.expandAllGroups(PricedItemsGridColumns.System);

        const fileName = await exportSelectedRows(...exportRows);
        workbook = await workbook.xlsx.readFile(fileName);
        worksheet = await workbook.getWorksheet(1);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that row values are correct in exported file - group1 , row 1', async () => {
        totalPriceForGroup1Row1 = formatNumber(dataArray[3].quantity * dataArray[3].unitPrice, '' + localisation, '1.2-2');
        const totalLaborForGroup1Row1 = formatNumber(dataArray[3].quantity * dataArray[3].unitLabor, '' + localisation, '1.3-3');

        expect(formatNumber(worksheet.getRow(3).getCell(14).value, '' + localisation, '1.2-2')).toEqual(totalPriceForGroup1Row1);
        expect(formatNumber(worksheet.getRow(3).getCell(15).value, '' + localisation, '1.3-3')).toEqual(totalLaborForGroup1Row1);
        expect(await worksheet.getRow(3).getCell(1).value).toEqual(dataArray[3].itemType);
        expect(await worksheet.getRow(3).getCell(2).value).toEqual(dataArray[3].catalogNumber);
        expect(await worksheet.getRow(3).getCell(3).value).toEqual(dataArray[3].itemName);
        expect(await worksheet.getRow(3).getCell(4).value).toEqual(dataArray[3].sizeId);
        expect(await worksheet.getRow(3).getCell(5).value).toEqual(null);
        expect(await worksheet.getRow(3).getCell(6).value).toEqual(null);
        expect(await worksheet.getRow(3).getCell(7).value).toEqual(dataArray[3].quantity);
        expect(await worksheet.getRow(3).getCell(8).value).toEqual(dataArray[3].unitPrice);
        expect(await worksheet.getRow(3).getCell(9).value).toEqual(null);
        expect(await worksheet.getRow(3).getCell(10).value).toEqual(dataArray[3].discountMultiplier);
        expect(await worksheet.getRow(3).getCell(11).value).toEqual(dataArray[3].netPrice);
        expect(await worksheet.getRow(3).getCell(12).value).toEqual(dataArray[3].unitLabor);
        expect(await worksheet.getRow(3).getCell(13).value).toEqual(dataArray[3].pricePer);
    })

    it('Test02 ensure that row values are correct in exported file - group 1, row 2', () => {
        const rolledUpQuantityForGroup1Row2 = formatNumber(dataArray[0].quantity + dataArray[1].quantity, '' + localisation, '1.2-2');
        totalPriceForGroup1Row2 = formatNumber(parseFloat(rolledUpQuantityForGroup1Row2) * dataArray[0].unitPrice, '' + localisation, '1.2-2');
        const totalLaborForGroup1Row2 = formatNumber(parseFloat(rolledUpQuantityForGroup1Row2) * dataArray[0].unitLabor, '' + localisation, '1.3-3');

        expect(formatNumber(worksheet.getRow(4).getCell(14).value, '' + localisation, '1.2-2')).toEqual(totalPriceForGroup1Row2);
        expect(formatNumber(worksheet.getRow(4).getCell(15).value, '' + localisation, '1.3-3')).toEqual(totalLaborForGroup1Row2);
        expect(worksheet.getRow(4).getCell(1).value).toEqual(dataArray[0].itemType);
        expect(worksheet.getRow(4).getCell(2).value).toEqual(dataArray[0].catalogNumber);
        expect(worksheet.getRow(4).getCell(3).value).toEqual(dataArray[0].itemName);
        expect(worksheet.getRow(4).getCell(4).value).toEqual(dataArray[0].sizeId);
        expect(worksheet.getRow(4).getCell(5).value).toEqual(null);
        expect(worksheet.getRow(4).getCell(6).value).toEqual(null);
        expect(worksheet.getRow(4).getCell(7).value).toEqual(dataArray[0].quantity + dataArray[1].quantity);
        expect(worksheet.getRow(4).getCell(8).value).toEqual(dataArray[0].unitPrice);
        expect(worksheet.getRow(4).getCell(9).value).toEqual(null);
        expect(worksheet.getRow(4).getCell(10).value).toEqual(dataArray[0].discountMultiplier);
        expect(worksheet.getRow(4).getCell(11).value).toEqual(dataArray[0].netPrice);
        expect(worksheet.getRow(4).getCell(12).value).toEqual(dataArray[0].unitLabor);
        expect(worksheet.getRow(4).getCell(13).value).toEqual(dataArray[0].pricePer);
        
    })

    it('Test03 ensure that total price summary is correct in exported file - group 1', () => {
        const totalPriceSummaryForGroup1 = parseFloat(totalPriceForGroup1Row1.replace(/,/g,'')) + parseFloat(totalPriceForGroup1Row2.replace(/,/g,''))
        const expectedTotalPriceSummaryForGroup1 = formatNumber(totalPriceSummaryForGroup1,'' + localisation, '1.2-2');

        expect(worksheet.getRow(2).getCell(14).value).toEqual(expectedTotalPriceSummaryForGroup1);
    })

    it('Test04 ensure that row values are correct in exported file - group2 , row 1', () => {
        totalPriceForGroup2Row1 = formatNumber(dataArray[2].quantity * dataArray[2].unitPrice, '' + localisation, '1.2-2');
        const totalLaborForGroup2Row1 = formatNumber(dataArray[2].quantity * dataArray[2].unitLabor, '' + localisation, '1.3-3');

        expect(formatNumber(worksheet.getRow(6).getCell(14).value, '' + localisation, '1.2-2')).toEqual(totalPriceForGroup2Row1);
        expect(formatNumber(worksheet.getRow(6).getCell(15).value, '' + localisation, '1.3-3')).toEqual(totalLaborForGroup2Row1);
        expect(worksheet.getRow(6).getCell(1).value).toEqual(dataArray[2].itemType);
        expect(worksheet.getRow(6).getCell(2).value).toEqual(dataArray[2].catalogNumber);
        expect(worksheet.getRow(6).getCell(3).value).toEqual(dataArray[2].itemName);
        expect(worksheet.getRow(6).getCell(4).value).toEqual(dataArray[2].sizeId);
        expect(worksheet.getRow(6).getCell(5).value).toEqual(null);
        expect(worksheet.getRow(6).getCell(6).value).toEqual(null);
        expect(worksheet.getRow(6).getCell(7).value).toEqual(dataArray[2].quantity);
        expect(worksheet.getRow(6).getCell(8).value).toEqual(dataArray[2].unitPrice);
        expect(worksheet.getRow(6).getCell(9).value).toEqual(null);
        expect(worksheet.getRow(6).getCell(10).value).toEqual(dataArray[2].discountMultiplier);
        expect(worksheet.getRow(6).getCell(11).value).toEqual(dataArray[2].netPrice);
        expect(worksheet.getRow(6).getCell(12).value).toEqual(dataArray[2].unitLabor);
        expect(worksheet.getRow(6).getCell(13).value).toEqual(dataArray[2].pricePer);
    })

    it('Test05 ensure that total price summary is correct in exported file - group 2', () => {
        const expectedTotalPriceSummaryForGroup2 = totalPriceForGroup2Row1;
        expect(worksheet.getRow(5).getCell(14).value).toEqual(expectedTotalPriceSummaryForGroup2);
    })

    
});