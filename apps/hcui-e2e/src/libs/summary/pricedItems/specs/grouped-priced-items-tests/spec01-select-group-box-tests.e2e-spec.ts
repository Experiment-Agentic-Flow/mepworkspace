import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteEstimate, createNewEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { browser, protractor } from "protractor";
import { navigateToSummaryPage } from "../../../../common/utils/navigation-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../../../../apps/hcui-e2e/src/libs/estimates/pages/create-estimate-pop-up.page";

describe('Spec01 - Grouped Priced Items - Select group box Tests', () => {
    const estimateName = generateUniqueName('GroupedPricedItemsSelectGroupBoxTests');
    const groupingDropDownList = new GroupingDropDownList();

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.MetricUnit);
        await navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test 1 ensure that group select box is displayed and enabled by default', async () => {
        expect(await groupingDropDownList.isGroupSelectBoxDisplayed(0)).toBeTruthy();
        expect(await groupingDropDownList.isGroupSelectBoxEnabled(0)).toBeTruthy();
    })

    it('Test 2 ensure that correct number and names of group by columns are displayed in the group select drop down list - first and default group select box and drop down list', async () => {
        await groupingDropDownList.clickGroupSelectBox(0);
        expect(await groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(6);
        expect(await groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'System', 'Material', 'Item Type', 'Manufacturer', 'Vendor']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 3 ensure that next group select box is displayed and enabled after group by column is selected in previous select box', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 0);
        expect(await groupingDropDownList.isGroupSelectBoxDisplayed(1)).toBeTruthy();
        expect(await groupingDropDownList.isGroupSelectBoxEnabled(1)).toBeTruthy();
    })

    it('Test 4 ensure that correct number and names of group by columns are displayed in the group select drop down list - second group select box', async () => {
        await groupingDropDownList.clickGroupSelectBox(1);
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(1).count()).toEqual(5);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(1)).toEqual(['Drawing', 'Material', 'Item Type', 'Manufacturer','Vendor']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 5 ensure that correct number and names of group by columns are displayed in the group select drop down list - third grouping level', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Material, 1);
        await  await groupingDropDownList.clickGroupSelectBox(2);
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(2).count()).toEqual(4);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(2)).toEqual(['Drawing', 'Item Type', 'Manufacturer','Vendor']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 6 ensure that correct number and names of group by columns are displayed in the group select drop down list - fourth grouping level', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 2);
        await  await groupingDropDownList.clickGroupSelectBox(3);
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(3).count()).toEqual(3);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(3)).toEqual(['Item Type', 'Manufacturer','Vendor']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 7 ensure that correct number and names of group by columns are displayed in the group select drop down list - fifth grouping level', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Manufacturer, 3);
        await  await groupingDropDownList.clickGroupSelectBox(4);
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(4).count()).toEqual(2);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(4)).toEqual(['Item Type','Vendor']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 8 ensure that correct number and names of group by columns are displayed in the group select drop down list - fifth grouping level', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.ItemType, 4);
        await  await groupingDropDownList.clickGroupSelectBox(5);
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(5).count()).toEqual(1);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(5)).toEqual(['Vendor']);
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    })

    it('Test 9 ensure that select group box is not displayed or enabled when grouped by all columns', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Vendor, 5);
        await expect(groupingDropDownList.isGroupSelectBoxDisplayed(6)).toBeFalsy();
    });
})