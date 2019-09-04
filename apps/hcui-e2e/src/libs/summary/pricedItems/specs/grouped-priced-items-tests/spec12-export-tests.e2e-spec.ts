import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { exportSelectedRows } from "../../utils/export-helper.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { browser } from "protractor";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { RetryHelper } from "../../../../../../../../common_e2e_files/utils/retryHelper.util";

const Excel = require('exceljs');

describe('Grouped Priced Items - Export Tests', () => {
    const estimateName = generateUniqueName('GroupedPricedItemsExportTests');
    const groupingDropDownList = new GroupingDropDownList();
    let workbook = new Excel.Workbook();
    let worksheet = workbook.getWorksheet(1);
    const exportRows: number[] = [0, 1, 3];
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const drawingFileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();

    const exportedColumnsArray = [
        "Item Type",
        "Item Description",
        "Size",
        "Manufacturer",
        "Quantity",
        "Price",
        "Price Unit",
        "Discount Multiplier",
        "Net Price",
        "Labor Hours",
        "Total Price",
        "Total Labor"
    ]
    const exportedColumnGroupHeadingsArray = [
        "System",
        "Chilled Water (Return)",
        "Heating Hot Water (Return)",
    ]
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
            drawingName: 'E1.1 - Trimble WCO'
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
            fittingEntryId: "22",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Wrot Copper',
            manufacturerName: '',
            itemType: 'Elbow',
            itemName: 'PC607 90 Elbow PxP',
            sizeId: '1',
            quantity: 0,
            unitPrice: 0.00,
            unitLabor: 0.000,
            discountMultiplier: null,
            netPrice: 0.00,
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

    it('Test01 - ensure that correct number of rows are displayed in exported file', () => {
        browser.sleep(5000);
        expect(worksheet.rowCount).toEqual(6);
    })

    it('Test02 - ensure that correct number of columns are displayed in exported file', () => {
        expect(worksheet.columnCount).toEqual(12);
    })

    it('Test03 - ensure that correct column headings are displayed in exported file', () => {
        for (let cellIndex = 1; cellIndex <= worksheet.columnCount; cellIndex++) {
            expect(worksheet.getRow(1).getCell(cellIndex).value).toEqual(exportedColumnsArray[cellIndex-1]);
        }
    })

    it('Test04 - ensure that correct group headings are displayed in exported file', () => {
        expect(worksheet.getRow(2).getCell(1).value).toEqual(exportedColumnGroupHeadingsArray[0] + ': '+exportedColumnGroupHeadingsArray[1]);
        expect(worksheet.getRow(5).getCell(1).value).toEqual(exportedColumnGroupHeadingsArray[0] + ': '+exportedColumnGroupHeadingsArray[2]);
    })

    it('Test05- ensure that discount multiplier in exported file is null when list price is 0 - row 3', () => {
        expect(worksheet.getRow(6).getCell(6).value).toEqual(dataArray[4].unitPrice);
        expect(worksheet.getRow(6).getCell(8).value).toEqual(null);
    })

    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec12-export-tests.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
});