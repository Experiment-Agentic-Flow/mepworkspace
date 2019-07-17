import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';
import { PreviewImagePopUpPage } from '../pages/preview-image-pop-up.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';

describe('Edit drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const previewImagePopUpPage = new PreviewImagePopUpPage();

    const estimateName = generateUniqueName('Edit Drawings');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
        done();
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    fit('Test 1 - ensure that only one row can be edited at a time', () => {
        drawingsPage.clickEditDrawingButton(0);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(true);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(1)).toBe(false);
        browser.sleep(5000);
        drawingsPage.clickEditDrawingButton(1);
        drawingsPage.clickEditDrawingButton(1);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(false);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(1)).toBe(true);
        drawingsPage.cancelEditUsingEscapeKey(1);
    })

    fit('Test 2 - ensure that drawing edit can be canceled using ESCAPE', () => {
        drawingsPage.clickEditDrawingButton(0);
        browser.sleep(5000);
        drawingsPage.clearDrawingNameInEditDrawingBox(0);
        drawingsPage.enterNewDrawingName(0, 'TEST');
        drawingsPage.cancelEditUsingEscapeKey(0);
        expect(drawingsPage.getDrawingName(0)).toEqual('E4.05 Roof Level Power Plan');
    })

    it('Test 3 - ensure that drawing edit can be committed using ENTER', () => {
        drawingsPage.clickEditDrawingButton(1);
        drawingsPage.clearDrawingNameInEditDrawingBox(1);
        drawingsPage.enterNewDrawingName(1, 'TEST-ENTER');
        drawingsPage.commitEditUsingEnterKey(1);
        expect(drawingsPage.getDrawingName(1)).toEqual('TEST-ENTER');
    })

    it('Test 4 - ensure that edit drawing is cancelled when clicked outside of the edit input box', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.searchBox.click();
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(false);
    })

    it('Test 5 - ensure that edited drawing name is saved when clicked outside of the edit input box', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.clearDrawingNameInEditDrawingBox(0);
        drawingsPage.enterNewDrawingName(0, 'Check if text is saved when clicked outside of the box');
        drawingsPage.searchBox.click();
        expect(drawingsPage.getDrawingName(0)).toEqual('Check if text is saved when clicked outside of the box');
    })

    it('Test 6 - ensure that long drawing name can be entered', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.clearDrawingNameInEditDrawingBox(0);
        drawingsPage.enterNewDrawingName(0, "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
        drawingsPage.commitEditUsingEnterKey(0);
        expect(drawingsPage.getDrawingName(0)).toEqual("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
    })

    it('Test 7 - ensure that changes are saved in estimate after drawing is edited', () => {
        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.clickOnEstimate(estimateName);
        browserWaitUntilElementIsClickable(takeoffPage.menuButton, 120000);
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.getDrawingName(0)).toEqual("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
    })

    it('Test 8 - ensure that while a drawing is being edited, edit drawing icon is clickable for other drawings', ()=> {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.clearDrawingNameInEditDrawingBox(0);
        drawingsPage.enterNewDrawingName(0,'A1 Drawing');
        drawingsPage.clickEditDrawingButton(1);
        expect(drawingsPage.isEditDrawingIconClickable(0)).toBeTruthy();
    });

    it('Test 9 - ensure that while a drawing is being edited, delete icon is clickable for all drawings', ()=> {
        expect(drawingsPage.isDeleteDrawingIconClickable(0) && drawingsPage.isDeleteDrawingIconClickable(1)).toBeTruthy();
    });

    it('Test 10 - ensure that while a drawing is being edited, drawing thumbnail is clickable for all drawings', ()=> {
        drawingsPage.clickEditDrawingButton(0);
        expect(drawingsPage.isDrawingThumbnailClickable(1)).toBeTruthy();
        browserWaitUntilVisibilityOf(previewImagePopUpPage.previewImage, 15000);
        previewImagePopUpPage.closePreviewImage();
    });
})
