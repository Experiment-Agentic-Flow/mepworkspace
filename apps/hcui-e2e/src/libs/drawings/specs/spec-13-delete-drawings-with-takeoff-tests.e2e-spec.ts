import { DrawingsPage } from '../pages/drawings.page';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';
import { SeedDataUtils } from '../../summary/pricedItems/utils/seed-data.util';
import { deleteLocalStorageGridUserStateKey } from '../../summary/pricedItems/utils/local-storage-helper.util';
import { RemoveDrawingPopUpPage } from '../pages/remove-drawing-pop-up.page';
import { browserWaitUntilInvisibilityOf, browserWaitUntilExpression, browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { addSystems } from '../../systems/utils/add-system-helper.util';
import { SystemsPage } from '../../systems/pages/systems.page';
import { setDrawingScale } from '../../takeoff/utils/set-drawing-scale-helper.util';
import { navigateToTicksheetPage, navigateToSummaryPage, navigateToDrawingsPage } from '../../common/utils/navigation-helper.util';
import { addTakeoffItem } from '../../ticksheet/utils/upload-takeoff-item-helper.util';
import { TicksheetPage } from '../../ticksheet/pages/ticksheet.page';

// Failing due to drawing conversion bug. These tests cannot work reliably until the bug is fixed.
describe('FAILING INTERMITTENTLY (CONVERSION BUG) Delete drawing with takeoff tests', () => {
    const drawingsPage = new DrawingsPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const drawingName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('DeleteDrawingsWithTakeoff');
    const removeDrawingPopUpPage = new RemoveDrawingPopUpPage();
    const systemsPage = new SystemsPage();
    const ticksheetPage = new TicksheetPage();

    const dataArray = [
        {
            id: '0',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 189,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
        {
            id: '1',
            fittingEntryId: "5",
            systemName: 'Chilled Water (Return)',
            materialName: 'Copper',
            manufacturerName: 'Cambridge-Lee',
            itemType: 'Pipe',
            itemName: 'Type L Hard Copper Tube PE',
            sizeId: '1',
            quantity: 193,
            unitPrice: 6.54,
            unitLabor: 0.0455,
            discountMultiplier: 1.000,
            netPrice: 6.54
        },
    ]

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName);
        await drawingsPage.uploadSingleFile(drawingName);
        await browserWaitUntilElementIsClickable(drawingsPage.getDrawingThumbnailElement(0),120000);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)',' Type L Hard Copper Tube PE','1',189);
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)',' Type L Hard Copper Tube PE','1',111);
        await navigateToDrawingsPage();
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 - ensure that title of the dialogue displayed when trying to delete drawing with takeoffs is correct', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        expect(await removeDrawingPopUpPage.getRemoveDrawingPopUpTitle()).toEqual('Remove Drawing');
    });

    it('Test02 - ensure that content of the dialogue displayed when trying to delete drawing with takeoffs is correct', async () => {
        expect(await removeDrawingPopUpPage.getRemoveDrawingPopUpMessage()).toEqual('You can not remove this drawing from this estimate because there are takeoffs or annotations already associated with this drawing.');
    });

    it('Test03 - ensure that dialogue is closed when accepted', async () => {
        removeDrawingPopUpPage.clickOkButtonOnRemoveDrawingDialogue();
        expect(await removeDrawingPopUpPage.isRemoveDrawingsDialogueDisplayed()).toBeFalsy();
    });

    it('Test04 - ensure that warning message is not displayed instead delete drawing dialogue is displayed when trying to delete a drawing with no takeoffs', async () => {
        await navigateToTicksheetPage();
        await ticksheetPage.deleteTakeoffItem(1);
        await ticksheetPage.deleteTakeoffItem(0);

        await navigateToDrawingsPage();
        await browserWaitUntilVisibilityOf(drawingsPage.getDeleteDrawingButtonElement(0), 120000)
        await drawingsPage.clickDeleteDrawingButton(0);
        
        expect(await deleteDrawingPopUpPage.isDeleteDrawingPopUpDisplayed()).toBeTruthy();
        expect(await removeDrawingPopUpPage.isRemoveDrawingsDialogueDisplayed()).toBeFalsy();
        
        await deleteDrawingPopUpPage.clickCancelDrawing();
    });

    
    it('Test05 - ensure that drawing that no longer has takeoff against it can be deleted', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        await browser.sleep(2000);

        expect(await drawingsPage.getNumberOfDrawingsInTheList()).toEqual(0);
    });
});