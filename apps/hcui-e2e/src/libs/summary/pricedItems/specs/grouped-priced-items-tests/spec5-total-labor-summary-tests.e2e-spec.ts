import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { formatNumber } from "@angular/common";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { RetryHelper } from "../../../../../../../../common_e2e_files/utils/retryHelper.util";

describe('Grouped Priced Items - Total labor summary Tests', () => {
    const estimateName = generateUniqueName('GroupedPricedItemsTotalLaborSummaryTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    const localisation = 'en-US';
    let expectedTotalLaborSummaryForGroupRow1, expectedTotalLaborSummaryForGroupRow2 = '';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: '1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34.00,
            unitPrice: 2999.99,
            discountMultiplier: 1,
            unitLabor: 1.027,
            drawingName: 'E1.1 - Trimble WCO'
        },
        {
            id: '1',
            fittingEntryId: '1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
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
            id: '2',
            fittingEntryId: "14",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'Generic Pipes',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '3/4',
            quantity: 82.00,
            unitPrice: 8.6,
            unitLabor: 0.052,
            discountMultiplier: 1.000,
            netPrice: 8.6,
        },
        {
            id: '3',
            fittingEntryId: "14",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'Generic Pipes',
            itemType: 'Pipe',
            itemName: 'A53 CW Sch 40 Blk T&C',
            sizeId: '3/4',
            quantity: 926.00,
            unitPrice: 8.6,
            unitLabor: 0.052,
            discountMultiplier: 1.000,
            netPrice: 8.6,
        }
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            dataArray);

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 0);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test 1 - ensure that total labor summary is correct for first group - "Chilled water (Return)"', async () => {
        const rolledUpQuantityForRow0 = formatNumber(dataArray[2].quantity + dataArray[3].quantity,''+localisation, '1.3-3');
        const totalLaborForRow0 = formatNumber(dataArray[2].unitLabor * parseFloat(rolledUpQuantityForRow0.replace(/,/g,'')), '' + localisation, '1.3-3');

        const totalLaborForRow1 = formatNumber(dataArray[0].unitLabor * dataArray[0].quantity, '' + localisation, '1.3-3');

        const totalLaborSummaryForGroupRow1 = parseFloat(totalLaborForRow0.replace(/,/g, '')) + parseFloat(totalLaborForRow1.replace(/,/g, ''));

        expectedTotalLaborSummaryForGroupRow1 = formatNumber(totalLaborSummaryForGroupRow1, '' + localisation, '1.3-3');

        const displayedTotalLaborSummary = await pricedItemsPage.getCellValuesForGroupHeaderRow('Chilled Water (Return)');

        expect(displayedTotalLaborSummary[3]).toEqual(expectedTotalLaborSummaryForGroupRow1);
    })

    it('Test 2 - ensure that total labor summary is correct for second group - "Heating Hot Water (Return)"', async () => {
        const totalLaborForRow0 = formatNumber(dataArray[1].unitLabor * dataArray[1].quantity, '' + localisation, '1.3-3');

        expectedTotalLaborSummaryForGroupRow2 = totalLaborForRow0;
        const displayedTotalLaborSummary = await pricedItemsPage.getCellValuesForGroupHeaderRow('Heating Hot Water (Return)');

        expect(displayedTotalLaborSummary[3]).toEqual(expectedTotalLaborSummaryForGroupRow2);
    })

    it('Test 3 - ensure that labor total is correct when items are grouped', async () => {
        const laborTotal = parseFloat(expectedTotalLaborSummaryForGroupRow1.replace(/,/g, '')) + parseFloat(expectedTotalLaborSummaryForGroupRow2.replace(/,/g, ''));
        const expectedLaborTotal = formatNumber(laborTotal, '' + localisation, '1.3-3');

        const displayedLaborTotal = await pricedItemsPage.getLaborTotal();
        expect(displayedLaborTotal).toEqual(expectedLaborTotal + ' hrs');
    })

    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec5-total-labor-summary-tests.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
});