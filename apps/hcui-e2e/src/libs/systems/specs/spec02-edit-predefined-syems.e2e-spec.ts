import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { addSystems, renameSystem, deleteItemListsForSelectedSystem, addNewItemList } from "../utils/add-system-helper.util";
import { SystemsPage, ItemLists } from "../pages/systems.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { browser } from "protractor";

describe('Spec02 - Systems - Edit System Tests', () => {
    const estimateName = generateUniqueName('PricedItemsDeletingItemsFromTakeOffUnrollingTest');
    const drawingsPage = new DrawingsPage();
    const systemsPage = new SystemsPage();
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

    fit('Test01 - ensure that pre-defined system can be renamed successfully', async () => {
       await renameSystem('Chilled Water (Return)','TEST');
       expect(await systemsPage.isEditedSystemDisplayed('TEST')).toBeTruthy();
       expect(await systemsPage.isEditedSystemDisplayed('Chilled Water (Return)')).toBeFalsy();
    })

    fit('Test02 - ensure that item list can be deleted successfully', async () => {
        await deleteItemListsForSelectedSystem('TEST', [ItemLists.CopperTypeL955Solder,ItemLists.CarbonSteelStdWtButtWeld]);
        expect(await systemsPage.getAllItemListsDescriptions('TEST')).toEqual([
            'Malleable Iron, Black, 150#, Thread',
            'Carbon Steel, Std Wt, Groove',
            'Carbon Steel, Std Wt, Butt Weld'
        ]);
    })

    fit('Test03 - ensure that new item list can be added successfully', async () => {
        await browser.sleep(120000);
        await addNewItemList('TEST',ItemLists.PVCSCH80SolventCement);
        expect(await systemsPage.getAllItemListsDescriptions('TEST')).toEqual([
            'Malleable Iron, Black, 150#, Thread',
            'Carbon Steel, Std Wt, Groove',
            'Carbon Steel, Std Wt, Butt Weld',
            'PVC, SCH 80, Solvent Cement'
        ]);
    })
})