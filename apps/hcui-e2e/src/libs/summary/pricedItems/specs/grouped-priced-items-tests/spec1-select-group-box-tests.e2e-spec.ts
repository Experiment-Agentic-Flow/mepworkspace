import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { browser, protractor } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { RetryHelper } from "../../../../../../../../common_e2e_files/utils/retryHelper.util";

describe('Grouped Priced Items - Select group box Tests', () => {
    const estimateName = generateUniqueName('GroupedPricedItemsSelectGroupBoxTests');
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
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
        {
            id: '4',
            fittingEntryId: "17",
            systemName: 'Potable Water, Cold',
            materialName: 'Copper',
            manufacturerName: 'Viega',
            itemType: 'Elbow',
            itemName: 'CU 2916 90 Elbow PR',
            sizeId: '1/2',
            quantity: 78.00,
            unitPrice: 4.02,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 4.02,
        },
        {
            id: '5',
            fittingEntryId: "17",
            systemName: 'Potable Water, Cold',
            materialName: 'Copper',
            manufacturerName: 'Viega',
            itemType: 'Elbow',
            itemName: 'CU 2916 90 Elbow PR',
            sizeId: '1/2',
            quantity: 78.00,
            unitPrice: 4.02,
            unitLabor: 0.078,
            discountMultiplier: 1.000,
            netPrice: 4.02,
        },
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
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    })

    it('Test 1 - ensure that group select box is displayed and enabled by default', async () => {
        expect(groupingDropDownList.getGroupSelectBox(0).isDisplayed());
        expect(groupingDropDownList.getGroupSelectBox(0).isEnabled()).toBeTruthy();
    })

    it('Test 2 - ensure that correct number and names of group by columns are displayed in the group select drop down list - first and default group select box and drop down list', async () => {
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(5);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'System', 'Material', 'Item Type', 'Manufacturer']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 3 - ensure that next group select box is displayed and enabled after group by column is selected in previous select box', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 0);
        expect(groupingDropDownList.getGroupSelectBox(1).isEnabled()).toBeTruthy();
        expect(groupingDropDownList.getGroupSelectBox(1).isDisplayed()).toBeTruthy();
    })

    it('Test 4 - ensure that correct number and names of group by columns are displayed in the group select drop down list - second group select box', async () => {
        await groupingDropDownList.getGroupSelectBox(1).click();
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(1).count()).toEqual(4);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(1)).toEqual(['Drawing', 'Material', 'Item Type', 'Manufacturer']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 5 - ensure that correct number and names of group by columns are displayed in the group select drop down list - third grouping level', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Material, 1);
        await groupingDropDownList.getGroupSelectBox(2).click();
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(2).count()).toEqual(3);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(2)).toEqual(['Drawing', 'Item Type', 'Manufacturer']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 6 - ensure that correct number and names of group by columns are displayed in the group select drop down list - fourth grouping level', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 2);
        await groupingDropDownList.getGroupSelectBox(3).click();
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(3).count()).toEqual(2);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(3)).toEqual(['Item Type', 'Manufacturer']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 7 - ensure that correct number and names of group by columns are displayed in the group select drop down list - fifth grouping level', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Manufacturer, 3);
        await groupingDropDownList.getGroupSelectBox(4).click();
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(4).count()).toEqual(1);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(4)).toEqual(['Item Type']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 8 - ensure that select group box is not displayed or enabled when grouped by all columns', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.ItemType, 4);
        await expect(groupingDropDownList.isGroupSelectBoxDisplayed(5)).toBeFalsy();
    })

    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec1-select-group-box-tests.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
})