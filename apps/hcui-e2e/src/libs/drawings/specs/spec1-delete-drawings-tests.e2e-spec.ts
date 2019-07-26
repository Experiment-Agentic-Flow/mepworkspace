import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates  } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne, uploadMultipleFiles } from '../utils/upload-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';

describe('Delete drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
    const takeoffPage = new TakeoffPage();

    const estimateName = generateUniqueName('Delete Drawings');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadMultipleFiles(2, 'E4.05 Roof Level Power Plan.pdf', 'E1.1 - Trimble WCO.pdf');
        done();
    });

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that delete drawing can be canceled by clicking No', () => {
        drawingsPage.clickDeleteDrawingButton(0);
        deleteDrawingPopUpPage.clickCancelOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
    });

    it('Test 2 - ensure that drawing is deleted and drawing list is refreshed', () => {
        drawingsPage.clickDeleteDrawingButton(0);
        deleteDrawingPopUpPage.clickDeleteDrawingOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
    });

    it('Test 3 - ensure that drawing can be deleted while being edited', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.clickDeleteDrawingButton(0);
        drawingsPage.clickDeleteDrawingButton(0);
        deleteDrawingPopUpPage.clickDeleteDrawingOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    });

    it('Test 4 - ensure that changes are saved in estimate after drawing is deleted', () => {
        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.clickOnEstimate(estimateName);
        takeoffPage.clickMenuButton();
        takeoffPage.clickDrawingsLink();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
        drawingsPage.clickBackToEstimatesButton();
    });    
});