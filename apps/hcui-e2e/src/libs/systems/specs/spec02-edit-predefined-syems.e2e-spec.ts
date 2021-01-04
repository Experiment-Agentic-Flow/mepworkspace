import { login } from "../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { addSystems, renameSystem, deleteItemListsForSelectedSystem, addNewItemList } from "../utils/add-system-helper.util";
import { SystemsPage, ItemLists } from "../pages/systems.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { navigateToTicksheetPage, navigateToSystemsPage, navigateToSummaryPage } from "../../common/utils/navigation-helper.util";
import { setDrawingScale } from "../../takeoff/utils/set-drawing-scale-helper.util";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { addTakeoffItem } from "../../ticksheet/utils/upload-takeoff-item-helper.util";
import { PricedItemsGridColumns, PricedItemsPage } from "../../summary/pricedItems/pages/priced-items.page";
import { GroupingDropDownList } from "../../summary/pricedItems/pages/grouping-drop-down-list.page";
import { browser } from "protractor";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";

xdescribe('Spec02 - Systems - Edit Predefined System Tests', () => {
    const estimateName = generateUniqueName('EditPredefinedSystemTests');
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const ticksheetPage = new TicksheetPage();
    const groupingDropDownList = new GroupingDropDownList();
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const drawingName = 'E1.1 - Trimble WCO';

    beforeAll(async (done) => {
        await login();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile(drawingName);
        await secondaryNavigationPage.clickSystemsLink();
        await addSystems(['Chilled Water (Return)']);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that item list can be deleted successfully', async () => {
        await systemsPage.selectSystemForEditing('Chilled Water (Return)');
        await browser.sleep(1000);
        await deleteItemListsForSelectedSystem(ItemLists.CopperTypeLPress);
        await deleteItemListsForSelectedSystem(ItemLists.CarbonSteelStdWtButtWeld);
        await systemsPage.saveSelectedSystem();

        expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toEqual(jasmine.arrayContaining([
            'Copper, Type L, 95/5 Solder',
            'Malleable Iron, Black, 150#, Thread',
            'Carbon Steel, Std Wt, Groove',
        ]));
    })

    it('Test02 - ensure that deleted item list is not available for selection in takeoff', async () => {
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await ticksheetPage.clickStartTakeoffButton();
        await ticksheetPage.clickTakeoffListSelectCell();
        expect(await ticksheetPage.isTakeoffListItemDisplayed('Copper, Type L, Press-Chilled Water (Return)')).toBeFalsy();
        expect(await ticksheetPage.isTakeoffListItemDisplayed('Carbon Steel, Std Wt, Butt Weld-Chilled Water (Return)')).toBeFalsy();
    })

    it('Test03 - ensure that new item list can be added successfully', async () => {
        await navigateToSystemsPage();
        await browser.sleep(2000);
        await addNewItemList('Chilled Water (Return)',ItemLists.PVCSCH80SolventCement);
        expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toEqual(jasmine.arrayContaining([
            'Copper, Type L, 95/5 Solder',
            'Malleable Iron, Black, 150#, Thread',
            'Carbon Steel, Std Wt, Groove',
            'PVC, SCH 80, Solvent Cement'
        ]));
    })

    it('Test04 - ensure that new item list is available for selection in takeoff', async () => {
        await navigateToTicksheetPage();
        await ticksheetPage.clickStartTakeoffButton();
        await ticksheetPage.clickTakeoffListSelectCell();
        expect(await ticksheetPage.isTakeoffListItemDisplayed('PVC, SCH 80, Solvent Cement-Chilled Water (Return)')).toBeTruthy();
    })

    it('Test05 - ensure that pre-defined system can be renamed successfully', async () => {
        await navigateToSystemsPage();
        await renameSystem('Chilled Water (Return)', 'TEST');
        expect(await systemsPage.isEditedSystemDisplayed('TEST')).toBeTruthy();
        expect(await systemsPage.isEditedSystemDisplayed('Chilled Water (Return)')).toBeFalsy();
    })

    it('Test06 - ensure that correct system name is displayed when group by Systems on summary page', async () => {
        await navigateToTicksheetPage();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-TEST', 'Type L Hard Copper Tube PE', '1', 189);
        await navigateToSummaryPage();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 0);
        await expect(pricedItemsPage.getAllGroupHeadersGroupedByColumn(PricedItemsGridColumns.System)).toEqual(['TEST']);
    })
})