import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { exportSelectedRows, exportAllRows } from "../../utils/export-helper.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { RetryHelper } from "../../../../../../../../common_e2e_files/utils/retryHelper.util";

const Excel = require('exceljs');

describe('Grouped Priced Items - Export and total labor summary Tests', () => {
    const estimateName = generateUniqueName('PricedItemsExportTotalLaborSummaryTests');
    const groupingDropDownList = new GroupingDropDownList();
    let workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const exportRows: number[] = [0, 1, 2];
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const drawingFileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const localisation = 'en-US';
    let totalLaborForGroup1Row1, totalLaborForGroup1Row2, totalLaborForGroup2Row1 = '';

    const dataArray = [
        {
            id: '0',
            fittingEntryId: '1',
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
            fittingEntryId: '1',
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
            fittingEntryId: '1',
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
            drawingName: 'E1.1 - Trimble WCO',
            netPrice: 2999.99
        },
        {
            id: '3',
            fittingEntryId: "14",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '3/4',
            quantity: 926.00,
            unitPrice: 8.6,
            unitLabor: 0.052,
            discountMultiplier: 1.000,
            netPrice: 8.6,
        },
        {
            id: '4',
            fittingEntryId: '1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '2',
            quantity: 129.00,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1,
            drawingName: 'E1.1 - Trimble WCO'
        },
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.seedData(
            estimateName,
            '0000001',
            drawingFileName,
            dataArray);

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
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

    it('Test01 - ensure that row values are correct in exported file - group1 , row 1', () => {
        const totalPriceForGroup1Row1 = formatNumber(dataArray[3].quantity * dataArray[3].unitPrice, '' + localisation, '1.2-2');
        totalLaborForGroup1Row1 = formatNumber(dataArray[3].quantity * dataArray[3].unitLabor, '' + localisation, '1.3-3');

        expect(formatNumber(worksheet.getRow(3).getCell(11).value, '' + localisation, '1.2-2')).toEqual(totalPriceForGroup1Row1);
        expect(formatNumber(worksheet.getRow(3).getCell(12).value, '' + localisation, '1.3-3')).toEqual(totalLaborForGroup1Row1);
        expect(worksheet.getRow(3).getCell(1).value).toEqual(dataArray[3].itemType);
        expect(worksheet.getRow(3).getCell(2).value).toEqual(dataArray[3].itemName);
        expect(worksheet.getRow(3).getCell(3).value).toEqual(dataArray[3].sizeId);
        expect(worksheet.getRow(3).getCell(4).value).toEqual(null);
        expect(worksheet.getRow(3).getCell(5).value).toEqual(dataArray[3].quantity);
        expect(worksheet.getRow(3).getCell(6).value).toEqual(dataArray[3].unitPrice);
        expect(worksheet.getRow(3).getCell(7).value).toEqual(null);
        expect(worksheet.getRow(3).getCell(8).value).toEqual(dataArray[3].discountMultiplier);
        expect(worksheet.getRow(3).getCell(9).value).toEqual(dataArray[3].netPrice);
        expect(worksheet.getRow(3).getCell(10).value).toEqual(dataArray[3].unitLabor);
    })

    it('Test02 - ensure that row values are correct in exported file - group 1, row 2', () => {
        const rolledUpQuantityForGroup1Row2 = formatNumber(dataArray[0].quantity + dataArray[1].quantity, '' + localisation, '1.2-2');
        const totalPriceForGroup1Row2 = formatNumber(parseFloat(rolledUpQuantityForGroup1Row2) * dataArray[0].unitPrice, '' + localisation, '1.2-2');
        totalLaborForGroup1Row2 = formatNumber(parseFloat(rolledUpQuantityForGroup1Row2) * dataArray[0].unitLabor, '' + localisation, '1.3-3');

        expect(formatNumber(worksheet.getRow(4).getCell(11).value, '' + localisation, '1.2-2')).toEqual(totalPriceForGroup1Row2);
        expect(formatNumber(worksheet.getRow(4).getCell(12).value, '' + localisation, '1.3-3')).toEqual(totalLaborForGroup1Row2);
        expect(worksheet.getRow(4).getCell(1).value).toEqual(dataArray[0].itemType);
        expect(worksheet.getRow(4).getCell(2).value).toEqual(dataArray[0].itemName);
        expect(worksheet.getRow(4).getCell(3).value).toEqual(dataArray[0].sizeId);
        expect(worksheet.getRow(4).getCell(4).value).toEqual(null);
        expect(worksheet.getRow(4).getCell(5).value).toEqual(dataArray[0].quantity + dataArray[1].quantity);
        expect(worksheet.getRow(4).getCell(6).value).toEqual(dataArray[0].unitPrice);
        expect(worksheet.getRow(4).getCell(7).value).toEqual(null);
        expect(worksheet.getRow(4).getCell(8).value).toEqual(dataArray[0].discountMultiplier);
        expect(worksheet.getRow(4).getCell(9).value).toEqual(dataArray[0].netPrice);
        expect(worksheet.getRow(4).getCell(10).value).toEqual(dataArray[0].unitLabor);
    })

    it('Test03 - ensure that total labor summary is correct in exported file - group 1', () => {
        const totalLaborSummaryForGroup1 = parseFloat(totalLaborForGroup1Row1.replace(/,/g,'')) + parseFloat(totalLaborForGroup1Row2.replace(/,/g,''))
        const expectedTotalLaborSummaryForGroup1 = formatNumber(totalLaborSummaryForGroup1,'' + localisation, '1.3-3');

        expect(worksheet.getRow(2).getCell(12).value).toEqual(expectedTotalLaborSummaryForGroup1);
    })

    it('Test04 - ensure that row values are correct in exported file - group2 , row 1', () => {
        const totalPriceForGroup2Row1 = formatNumber(dataArray[2].quantity * dataArray[2].unitPrice, '' + localisation, '1.2-2');
        totalLaborForGroup2Row1 = formatNumber(dataArray[2].quantity * dataArray[2].unitLabor, '' + localisation, '1.3-3');

        expect(formatNumber(worksheet.getRow(6).getCell(11).value, '' + localisation, '1.2-2')).toEqual(totalPriceForGroup2Row1);
        expect(formatNumber(worksheet.getRow(6).getCell(12).value, '' + localisation, '1.3-3')).toEqual(totalLaborForGroup2Row1);
        expect(worksheet.getRow(6).getCell(1).value).toEqual(dataArray[2].itemType);
        expect(worksheet.getRow(6).getCell(2).value).toEqual(dataArray[2].itemName);
        expect(worksheet.getRow(6).getCell(3).value).toEqual(dataArray[2].sizeId);
        expect(worksheet.getRow(6).getCell(4).value).toEqual(null);
        expect(worksheet.getRow(6).getCell(5).value).toEqual(dataArray[2].quantity);
        expect(worksheet.getRow(6).getCell(6).value).toEqual(dataArray[2].unitPrice);
        expect(worksheet.getRow(6).getCell(7).value).toEqual(null);
        expect(worksheet.getRow(6).getCell(8).value).toEqual(dataArray[2].discountMultiplier);
        expect(worksheet.getRow(6).getCell(9).value).toEqual(dataArray[2].netPrice);
        expect(worksheet.getRow(6).getCell(10).value).toEqual(dataArray[2].unitLabor);
    })

    it('Test05 - ensure that total labor summary is correct in exported file - group 2', () => {
        const expectedTotalLaborSummaryForGroup2 = totalLaborForGroup2Row1;
        expect(worksheet.getRow(5).getCell(12).value).toEqual(expectedTotalLaborSummaryForGroup2);
    })

    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec14-export-total-labor-summary-tests.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
});