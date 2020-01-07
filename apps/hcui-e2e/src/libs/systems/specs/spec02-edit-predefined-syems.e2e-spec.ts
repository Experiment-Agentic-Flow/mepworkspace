import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { addSystems, renameSystem, deleteItemListsForSelectedSystem, addNewItemList } from "../utils/add-system-helper.util";
import { SystemsPage, ItemLists } from "../pages/systems.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { browser } from "protractor";
import { navigateToTicksheetPage, navigateToSystemsPage, navigateToSummaryPage } from "../../common/utils/navigation-helper.util";
import { setDrawingScale } from "../../takeoff/utils/set-drawing-scale-helper.util";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { addTakeoffItem } from "../../ticksheet/utils/upload-takeoff-item-helper.util";
import { PricedItemsGridColumns, PricedItemsPage } from "../../summary/pricedItems/pages/priced-items.page";
import { GroupingDropDownList } from "../../summary/pricedItems/pages/grouping-drop-down-list.page";

describe('Spec02 - Systems - Edit Predefined System Tests', () => {
    const estimateName = generateUniqueName('EditPredefinedSystemTests');
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
    const ticksheetPage = new TicksheetPage();
    const groupingDropDownList = new GroupingDropDownList();
    const pricedItemsPage = new PricedItemsPage();
    const drawingName = 'E1.1 - Trimble WCO';

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile(drawingName);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)']);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that item list can be deleted successfully', async () => {
        await systemsPage.selectSystemForEditing('Chilled Water (Return)');
        await deleteItemListsForSelectedSystem(ItemLists.CopperTypeL955Solder);
        await deleteItemListsForSelectedSystem(ItemLists.CarbonSteelStdWtButtWeld);
        await systemsPage.saveSelectedSystem();

        expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toEqual([
            'Malleable Iron, Black, 150#, Thread',
            'Carbon Steel, Std Wt, Groove',
            'Copper, Type L, Press'
        ]);
    })

    it('Test02 - ensure that deleted item list is not available for selection in takeoff', async () => {
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await ticksheetPage.clickStartTakeoffButton();
        await ticksheetPage.clickPicklistItemColumn();
        expect(await ticksheetPage.isPicklistItemDisplayed('Copper, Type L, 95/5 Solder-Chilled Water (Return)')).toBeFalsy();
        expect(await ticksheetPage.isPicklistItemDisplayed('Carbon Steel, Std Wt, Butt Weld-Chilled Water (Return)')).toBeFalsy();
    })

    it('Test03 - ensure that new item list can be added successfully', async () => {
        await navigateToSystemsPage();
        await addNewItemList('Chilled Water (Return)', ItemLists.PVCSCH80SolventCement);
        expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toEqual([
            'Malleable Iron, Black, 150#, Thread',
            'Carbon Steel, Std Wt, Groove',
            'Copper, Type L, Press',
            'PVC, SCH 80, Solvent Cement'
        ]);
    })

    it('Test04 - ensure that new item list is available for selection in takeoff', async () => {
        await navigateToTicksheetPage();
        await ticksheetPage.clickStartTakeoffButton();
        await ticksheetPage.clickPicklistItemColumn();
        expect(await ticksheetPage.isPicklistItemDisplayed('PVC, SCH 80, Solvent Cement-Chilled Water (Return)')).toBeTruthy();
    })

    it('Test05 - ensure that pre-defined system can be renamed successfully', async () => {
        await navigateToSystemsPage();
        await renameSystem('Chilled Water (Return)', 'TEST');
        expect(await systemsPage.isEditedSystemDisplayed('TEST')).toBeTruthy();
        expect(await systemsPage.isEditedSystemDisplayed('Chilled Water (Return)')).toBeFalsy();
    })

    it('Test06 - ensure that correct system name is displayed when group by Systems on summary page', async () => {
        await navigateToTicksheetPage();
        await addTakeoffItem('Copper, Type L, Press-TEST', 'Type L Hard Copper Tube PE', '1', 189);
        await navigateToSummaryPage();
        await groupingDropDownList.groupByColumn(PricedItemsGridColumns.System, 0);
        await expect(pricedItemsPage.getAllGroupHeadersGroupedByColumn(PricedItemsGridColumns.System)).toEqual(['TEST']);
    })

    it('Test07 - ensure that system cannot be deleted when there is takeoff item associated with the system', async () => {
        await navigateToSystemsPage();
        await systemsPage.selectSystemForEditing('TEST');
        expect(await systemsPage.isRemoveThisSystemButtonClickable()).toBeFalsy();
    })

})