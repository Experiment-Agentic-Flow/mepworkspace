import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { browser, protractor } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { RetryHelper } from "../../../../../../../../common_e2e_files/utils/retryHelper.util";

describe('Grouped Priced Items - Grouping extension Tests', () => {
    const estimateName = generateUniqueName('GroupedPricedItemsGroupingExtensionTests');
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName1 = 'E1.1 - Trimble WCO';
    const fileName2 = 'E2.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const groupingDropDownList = new GroupingDropDownList();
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
            fittingEntryId: "2",
            systemName: 'Chilled Water (Return)',
            materialName: 'Ductile Iron',
            manufacturerName: 'Victaulic',
            itemType: 'Tee',
            itemName: 'VIC 20 Tee',
            sizeId: '2',
            quantity: 45.00,
            unitPrice: 0.00,
            discountMultiplier: null,
            netPrice: 0.00,
            unitLabor: 0.333,
        },
        {
            id: '3',
            fittingEntryId: "4",
            systemName: 'Heating Hot Water (Return)',
            drawingName: 'E1.1 - Trimble WCO Page 1',
            materialName: 'Brass',
            manufacturerName: 'Uponor',
            itemType: 'Pipe',
            itemName: 'B43 SMLS STD Red Brass Pipe Thrd',
            sizeId: '1',
            quantity: 789.00,
            unitPrice: 56.66,
            unitLabor: 0.250,
            discountMultiplier: 1.000,
            netPrice: 56.66,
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
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.ItemType, 0);
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 1);
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Material, 2);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test 1 - ensure grouping is correct when grouped by all columns - group1', async () => {
        await pricedItemsPage.expandGroups('Pipe');
        await pricedItemsPage.expandGroups('Pipe,E2.1 - Trimble WCO');
        await pricedItemsPage.expandGroups('Pipe,E2.1 - Trimble WCO,Brass');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroup('Pipe');
    })

    it('Test 2 - ensure grouping is correct when grouped by all columns - group2', async () => {
        await pricedItemsPage.expandGroups('Elbow');
        await pricedItemsPage.expandGroups('Elbow,E1.1 - Trimble WCO');
        await pricedItemsPage.expandGroups('Elbow,E1.1 - Trimble WCO,Carbon Steel');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroup('Elbow');
    })

    it('Test 3 - ensure grouping is correct when grouped by all columns - group3', async () => {
        await pricedItemsPage.expandGroups('Tee');
        await pricedItemsPage.expandGroups('Tee,E1.1 - Trimble WCO');
        await pricedItemsPage.expandGroups('Tee,E1.1 - Trimble WCO,Ductile Iron');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroup('Tee');
    })

    it('Test 4 - ensure group by columns are correct when grouping is changed', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 1);
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(2).count()).toEqual(3);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(2)).toEqual(['Drawing', 'Material', 'Manufacturer']);
    })

    it('Test 5 - ensure grouping is correct when group by column is changed for the second group - group1', async () => {
        await pricedItemsPage.expandGroups('Pipe');
        await pricedItemsPage.expandGroups('Pipe,Heating Hot Water (Return)');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroup('Pipe');
    })

    it('Test 6 - ensure grouping is correct when grouped by all columns - group2, sub-group1', async () => {
        await pricedItemsPage.expandGroups('Elbow');
        await pricedItemsPage.expandGroups('Elbow,Chilled Water (Return)');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroups('Elbow,Chilled Water (Return)', 'Elbow');
    })

    it('Test 7 - ensure grouping is correct when grouped by all columns - group2, sub-group2', async () => {
        await pricedItemsPage.expandGroups('Elbow');
        await pricedItemsPage.expandGroups('Elbow,Heating Hot Water (Return)');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroups('Elbow');
    })

    it('Test 8 - ensure grouping is correct when group by column is changed for the second group - group3', async () => {
        await pricedItemsPage.expandGroups('Tee');
        await pricedItemsPage.expandGroups('Tee,Chilled Water (Return)');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroups('Tee');
    })

    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec3-changing-grouping-by-columns-tests.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
});