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
import { browserWaitUntilInvisibilityOf, browserWaitUntilExpression, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';

// Failing due to drawing conversion bug. These tests cannot work reliably until the bug is fixed.
describe('FAILING INTERMITTENTLY (CONVERSION BUG) Delete drawing with takeoff tests', () => {
    const drawingsPage = new DrawingsPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO';
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('DeleteDrawingsWithTakeoff');
    const removeDrawingPopUpPage = new RemoveDrawingPopUpPage();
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
        await browser.waitForAngularEnabled(false);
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
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        await drawingsPage.hasPageLoaded();
        await browser.waitForAngularEnabled(true);
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 - ensure that title of the dialogue displayed when trying to delete drawing with takeoffs is correct', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await await removeDrawingPopUpPage.hasPageLoaded();
        const dialogueTitle = await removeDrawingPopUpPage.removeDrawingPopUpTitle.getText();
        expect(dialogueTitle).toEqual('Remove Drawing');
    });

    it('Test02 - ensure that content of the dialogue displayed when trying to delete drawing with takeoffs is correct', async () => {
        const dialogueContent = await removeDrawingPopUpPage.removeDrawingPopUpMessage.getText();
        expect(dialogueContent).toEqual('You can not remove this drawing from this estimate because there are takeoffs or annotations already associated with this drawing.');
    });

    it('Test03 - ensure that dialogue is closed when accepted', () => {
        removeDrawingPopUpPage.okButtonOnRemoveDrawingDialogue.click();
        expect(removeDrawingPopUpPage.isRemoveDrawingsDialogueDisplayed()).toBeFalsy();
    });

    it('Test04 - ensure that warning message is not displayed instead delete drawing dialogue is displayed when trying to delete a drawing with no takeoffs', async () => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.deleteTakeoffItem(0, dataArray);
        await seeder.deleteTakeoffItem(1, dataArray);

        await browser.refresh();
        await browserWaitUntilVisibilityOf(drawingsPage.getDeleteDrawingButtonElement(0), 120000)
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        
        expect(deleteDrawingPopUpPage.deleteDrawingPopUp.isDisplayed()).toBeTruthy();
        expect(removeDrawingPopUpPage.isRemoveDrawingsDialogueDisplayed()).toBeFalsy();
        
        await deleteDrawingPopUpPage.clickCancelDrawing();
    });

    
    it('Test05 - ensure that drawing that no longer has takeoff against it can be deleted', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        await browserWaitUntilInvisibilityOf(deleteDrawingPopUpPage.deleteDrawingPopUp, 10000);
        await browser.sleep(2000);

        expect(drawingsPage.getNumberOfDrawingsInTheList()).toEqual(0);
    });
});