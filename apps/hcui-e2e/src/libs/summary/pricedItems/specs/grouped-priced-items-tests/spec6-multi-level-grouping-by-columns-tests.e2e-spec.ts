import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { RetryHelper } from "../../../../../../../../common_e2e_files/utils/retryHelper.util";

describe('Grouped Priced Items - Multi level grouping Tests', () => {

    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('GroupedPricedItemsMultiLevelGroupingTests');
    const seeder = new SeedDataUtils();
    const fileName1 = 'E1.1 - Trimble WCO';
    const fileName2 = 'E2.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "5",
            drawingName: 'E1.1 - Trimble WCO',
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189.00,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '1',
            fittingEntryId: "5",
            drawingName: 'E1.1 - Trimble WCO',
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 193.00,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '2',
            fittingEntryId: "1",
            drawingName: 'E1.1 - Trimble WCO',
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
            id: '3',
            fittingEntryId: "1",
            drawingName: 'E2.1 - Trimble WCO',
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
            id: '4',
            fittingEntryId: "1",
            drawingName: 'E2.1 - Trimble WCO',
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
            id: '5',
            fittingEntryId: "3",
            drawingName: 'E2.1 - Trimble WCO',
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
            dataArray.slice(0, 3)
        );
        await seeder.seedDataForEstimate(
            estimate,
            fileName2,
            dataArray.slice(3, 6)
        );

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

    it('Test01 - ensure that correct number of group header rows for Drawing group are displayed', async () => {
        await expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.Drawing)).toEqual(2);
    })

    it('Test02 - ensure that correct number of group header rows for System group are displayed', async () => {
        await pricedItemsPage.expandGroups('E1.1 - Trimble WCO');
        await pricedItemsPage.expandGroups('E2.1 - Trimble WCO');
        await expect(pricedItemsPage.getNumberOfGroupHeaderRowsGroupedByColumn(PricedItemsGridColumns.System)).toEqual(3);
        await pricedItemsPage.collapseGroups('E2.1 - Trimble WCO');
    })

    it('Test03 - ensure that correct number of rows are displayed under each group - Group 1', async () => {
        await pricedItemsPage.expandGroups('E1.1 - Trimble WCO,Chilled Water (Return)');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
        await pricedItemsPage.collapseGroups('E1.1 - Trimble WCO');
    })

    it('Test04 - ensure that correct number of rows are displayed under each group - Group 2', async () => {
        await pricedItemsPage.expandGroups('E2.1 - Trimble WCO');
        await pricedItemsPage.expandGroups('E2.1 - Trimble WCO,Chilled Water (Return)');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);

        await pricedItemsPage.collapseGroups('E2.1 - Trimble WCO,Chilled Water (Return)');

        await pricedItemsPage.expandGroups('E2.1 - Trimble WCO,Heating Hot Water (Return)');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
        await pricedItemsPage.collapseGroups('E2.1 - Trimble WCO,Heating Hot Water (Return)', 'E2.1 - Trimble WCO');
    })

    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec6-multi-level-grouping-by-columns-tests.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
});