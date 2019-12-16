import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteEstimate, createNewEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { RetryHelper } from "../../../../../../../../common_e2e_files/utils/retryHelper.util";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../../common/utils/navigation-helper.util";
import { addTakeoffItem } from "../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { DrawingsPage } from "../../../../drawings/pages/drawings.page";
import { addSystems } from "../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../systems/pages/systems.page";
import { setDrawingScale } from "../../../../takeoff/utils/set-drawing-scale-helper.util";
import { TicksheetPage } from "../../../../../../../../apps/hcui-e2e/src/libs/ticksheet/pages/ticksheet.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../../../../apps/hcui-e2e/src/libs/estimates/pages/create-estimate-pop-up.page";

describe('Spec03 - Grouped Priced Items - Grouping extension Tests', () => {
    const estimateName = generateUniqueName('GroupedPricedItemsGroupingExtensionTests');
    const drawing1 = 'E1.1 - Trimble WCO';
    const drawing2 = 'E2.1 - Trimble WCO';
    const groupingDropDownList = new GroupingDropDownList();
    const pricedItemsPage = new PricedItemsPage();
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const ticksheetPage = new TicksheetPage();
    
    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.MetricUnit);
        await drawingsPage.uploadSingleFile(drawing1);
        await drawingsPage.uploadSingleFile(drawing2);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)','Heating Hot Water (Return)']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawing1, drawing2]);
        await navigateToTicksheetPage();
        await ticksheetPage.selectDrawing(drawing1);
        await addTakeoffItem('Carbon Steel, Std Wt, Butt Weld-Heating Hot Water (Return)',' CS 90 LR Elbow STD','1',4.00);
        await ticksheetPage.selectDrawing(drawing2);
        await addTakeoffItem('Carbon Steel, Std Wt, Groove-Chilled Water (Return)','VIC 20 Te','2',4.00);
        await navigateToSummaryPage();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.ItemType, 0);
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 1);
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Material, 2);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test 1 ensure grouping is correct when grouped by all columns - group1', async () => {
        await pricedItemsPage.expandGroups('Elbow');
        await pricedItemsPage.expandGroups('Elbow,E1.1 - Trimble WCO');
        await pricedItemsPage.expandGroups('Elbow,E1.1 - Trimble WCO,Carbon Steel');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroup('Elbow');
    })

    it('Test 2 ensure grouping is correct when grouped by all columns - group2', async () => {
        await pricedItemsPage.expandGroups('Tee');
        await pricedItemsPage.expandGroups('Tee,E2.1 - Trimble WCO');
        await pricedItemsPage.expandGroups('Tee,E2.1 - Trimble WCO,Ductile Iron');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroup('Tee');
    })

    it('Test 3 ensure group by columns are correct when grouping is changed', async () => {
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 1);
        await groupingDropDownList.clickGroupSelectBox(2);
        await expect(groupingDropDownList.getAllGroupByColumnElementsInDropDownList(2).count()).toEqual(4);
        await expect(groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(2)).toEqual(['Drawing', 'Material', 'Manufacturer', 'Vendor']);
    })

    it('Test 4 ensure grouping is correct when group by column is changed for the second group - group1', async () => {
        await pricedItemsPage.expandGroups('Elbow');
        await pricedItemsPage.expandGroups('Elbow,Heating Hot Water (Return)');
        await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
        await pricedItemsPage.collapseGroup('Elbow');
    })

    it('Test 5 ensure grouping is correct when group by column is changed for the second group - group2', async () => {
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