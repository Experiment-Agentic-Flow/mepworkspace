import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { createNewEstimates, deleteAllEstimates  } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../../common_e2e_files/pages/estimates/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { uploadFilesOneByOne } from '../../../common_e2e_files/utils/upload-helper.util';
import { DeleteDrawingPopUpPage } from '../../../common_e2e_files/pages/drawings/delete-drawing-pop-up.page';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Delete drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();

    const estimateName = generateUniqueName('Delete Drawings');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf', 'E1.1 - Trimble WCO.pdf');
    });

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that delete drawing can be canceled by clicking No', () => {
        drawingsPage.clickDeleteDrawingButton(0);
        deleteDrawingPopUpPage.clickNoOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
    });

    it('Test 2 - ensure that drawing is deleted and drawing list is refreshed', () => {
        drawingsPage.clickDeleteDrawingButton(0);
        deleteDrawingPopUpPage.clickYesOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
    });

    it('Test 3 - ensure that drawing can be deleted while being edited', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.clickDeleteDrawingButton(0);
        deleteDrawingPopUpPage.clickYesOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    });

    it('Test 4 - ensure that changes are saved in estimate after drawing is deleted', () => {
        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.clickOnEstimate(estimateName);
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    });    
});