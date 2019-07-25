import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates  } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne, uploadMultipleFiles } from '../utils/upload-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';
import { SeedDataUtils } from '../../summary/pricedItems/utils/seed-data.util';
import { deleteLocalStorageGridUserStateKey } from '../../summary/pricedItems/utils/local-storage-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { RemoveDrawingPopUpPage } from '../pages/remove-drawing-pop-up.page';

describe('Delete drawing with takeoff tests', () => {
    const drawingsPage = new DrawingsPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const fileName = 'E1.1 - Trimble WCO.pdf';
    const estimatesPage = new EstimatesPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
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
        await takeoffPage.clickDrawingsLink();
        await drawingsPage.clickDeleteDrawingButton(0);
        done();
    });

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test01 - ensure that title of the dialogue displayed when trying to delete drawing with takeoffs is correct', async () => {
        const dialogueTitle = await removeDrawingPopUpPage.removeDrawingPopUpTitle.getText();
        await expect(dialogueTitle).toEqual('Remove Drawing');
    });

    it('Test02 - ensure that content of the dialogue displayed when trying to delete drawing with takeoffs is correct', async () => {
        const dialogueContent = await removeDrawingPopUpPage.removeDrawingPopUpMessage.getText();
        await expect(dialogueContent).toEqual('You can not remove this drawing from this estimate because there are takeoffs or annotations already associated with this drawing.');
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
        await drawingsPage.clickDeleteDrawingButton(0);
        expect(removeDrawingPopUpPage.isRemoveDrawingsDialogueDisplayed()).toBeFalsy();
        expect(deleteDrawingPopUpPage.deleteDrawingPopUp.isDisplayed()).toBeTruthy();
        await deleteDrawingPopUpPage.clickCancelOnDeleteDrawingDialogue();
    });

    it('Test05 - ensure that drawing with takeoffs cannot be deleted when new takeoff items are uploaded', async () => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            dataArray);

        await browser.refresh();
        await drawingsPage.clickDeleteDrawingButton(0);
        expect(removeDrawingPopUpPage.isRemoveDrawingsDialogueDisplayed()).toBeFalsy();
        expect(deleteDrawingPopUpPage.deleteDrawingPopUp.isDisplayed()).toBeTruthy();
    });

    it('Test06 - ensure that drawing with no takeoffs can be deleted', async () => {
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        await expect(drawingsPage.getNumberOfDrawingsInTheList()).toEqual(0);
    });
});