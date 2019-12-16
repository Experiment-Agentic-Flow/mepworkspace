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
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../../../../apps/hcui-e2e/src/libs/estimates/pages/create-estimate-pop-up.page";

describe('Spec02 - Grouped Priced Items - Grid Tests', () => {
    const estimateName = generateUniqueName('GroupedPricedItemsGridTests');
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const drawingName = 'E1.1 - Trimble WCO.pdf';
    const pricedItemsPage = new PricedItemsPage();
    const groupingDropDownList = new GroupingDropDownList();
 
    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.MetricUnit);
        await drawingsPage.uploadSingleFile(drawingName);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)'])
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await addTakeoffItem('Carbon Steel, Std Wt, Butt Weld-Chilled Water (Return)',' CS 90 LR Elbow STD','1',34.00);
        await navigateToSummaryPage();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 0);
        await pricedItemsPage.expandGroup('Chilled Water (Return)');
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test 1 ensure that net price grid cell is not editable when items are grouped', async() => {
        expect(await pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.NetPrice)).toBeFalsy();
    })

    it('Test 2 ensure that discount multiplier grid cell is not editable when items are grouped', async() => {
        expect(await pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.DiscountMultiplier)).toBeFalsy();
    })

    it('Test 3 ensure that labor grid cell is not editable when items are grouped', async() => {
        expect(await pricedItemsPage.isGridCellEditable(0, PricedItemsGridColumns.Labor)).toBeFalsy();
    })

    it('Test 4 ensure that apply discount multiplier button is not displayed when items are grouped', async () => {
        await pricedItemsPage.selectAllRows();
        expect(await pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    })  
    
    const myReporter = {
        specDone: function (result) {
            if (result.status === 'failed') {
                const retryHelper = new RetryHelper();
                const specName = 'spec2-grid-tests-when-items-are-grouped.e2e-spec.ts';
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };

    jasmine.getEnv().addReporter(myReporter);
});