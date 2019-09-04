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

describe('Grouped Priced Items - Multi level grouping and total labor summary Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('PricedItemsMultiLevelGroupingTotalLaborSummaryTests');
    const seeder = new SeedDataUtils();
    const fileName1 = 'E1.1 - Trimble WCO';
    const fileName2 = 'E2.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    let expectedTotalLaborSummaryForGroup1, expectedTotalLaborSummaryForGroup2 = '';
    const localisation = 'en-US';
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34.00,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99
        },
        {
            id: '1',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129.00,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1.000,
            netPrice: 2999.99
        },
        {
            id: '2',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO Page 1',
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '4',
            quantity: 129.00,
            unitPrice: 4589.99,
            unitLabor: 2.333,
            discountMultiplier: 1.000,
            netPrice: 4589.99
        },
        {
            id: '3',
            fittingEntryId: "3",
            drawingName: 'E2.1 - Trimble WCO Page 1',
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Elbow',
            itemName: 'VIC 10 90 Elbow',
            sizeId: '2',
            quantity: 2.00,
            unitPrice: 49.99,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 49.99
        },
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);

        const estimate = await seeder.createEstimate(estimateName, '0000001');

        await seeder.seedDataForEstimate(
            estimate,
            fileName1,
            dataArray.slice(0, 3));

        await seeder.seedDataForEstimate(
            estimate,
            fileName2,
            dataArray.slice(3, 4));

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 0);
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 1);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })


    it('Test01 - ensure that total labor summary is correct for group - group 1', async () => {
        const totalLaborForSubGroup1Row1 = formatNumber(dataArray[0].quantity * dataArray[0].unitLabor, '' + localisation, '1.3-3');

        const totalLaborSummaryForSubGroup1 = totalLaborForSubGroup1Row1;

        const totalLaborForSubGroup2Row1 = formatNumber(dataArray[1].unitLabor * dataArray[1].quantity, '' + localisation, '1.3-3');

        const totalLaborForSubGroup2Row2 = formatNumber(dataArray[2].unitLabor * dataArray[2].quantity, '' + localisation, '1.3-3');

        const totalLaborSummaryForSubGroup2 = formatNumber(parseFloat(totalLaborForSubGroup2Row1.replace(/,/g, '')) + parseFloat(totalLaborForSubGroup2Row2.replace(/,/g, '')), '' + localisation, '1.3-3');

        const totalLaborSummaryForGroup1 = parseFloat(totalLaborSummaryForSubGroup1.replace(/,/g, '')) + parseFloat(totalLaborSummaryForSubGroup2.replace(/,/g, ''));

        expectedTotalLaborSummaryForGroup1 = formatNumber(totalLaborSummaryForGroup1, '' + localisation, '1.3-3');

        const displayedTotolLaborSummaryForGroup = await pricedItemsPage.getCellValuesForGroupHeaderRow('E1.1 - Trimble WCO');

        expect(displayedTotolLaborSummaryForGroup[3]).toEqual(expectedTotalLaborSummaryForGroup1);
    })

    it('Test02 - ensure that total labor summary is correct for group - group 2', async () => {
        const totalLaborForSubGroup1 = formatNumber(dataArray[3].unitLabor * dataArray[3].quantity, '' + localisation, '1.3-3');
        expectedTotalLaborSummaryForGroup2 = totalLaborForSubGroup1;

        const displayedTotolLaborSummaryForGroup = await pricedItemsPage.getCellValuesForGroupHeaderRow('E2.1 - Trimble WCO');

        expect(displayedTotolLaborSummaryForGroup[3]).toEqual(expectedTotalLaborSummaryForGroup2);
    })

    it('Test03 - ensure that labor total is correct', async () => {
        const laborTotal = parseFloat(expectedTotalLaborSummaryForGroup1.replace(/,/g, '')) + parseFloat(expectedTotalLaborSummaryForGroup2.replace(/,/g, ''));
        const expectedLaborTotal = formatNumber(laborTotal, '' + localisation, '1.3-3');

        const displayedLaborTotal = await pricedItemsPage.getLaborTotal();

        expect(displayedLaborTotal).toEqual(expectedLaborTotal + ' hrs');
    })

    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec8-total-labor-summary-and-multi-level-grouping-tests.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
});