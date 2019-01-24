import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates  } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { navigateToEstimatesPageFromDrawingPage } from '../utils/navigation-from-drawings-page-helper.util';

const dateFormat = require('dateformat');

describe('Delete drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
    const estimateName = 'Delete Drawings'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf', 'E1.1 - Trimble WCO.pdf');
    });

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that delete drawing can be canceled by clicking No', () => {
        drawingsPage.clickDeleteDrawingButton(0);
        deleteDrawingPopUpPage.clickNoOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
    });

    it('ensure that drawing is deleted and drawing list is refreshed', () => {
        drawingsPage.clickDeleteDrawingButton(0);
        deleteDrawingPopUpPage.clickYesOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
    });

    it('ensure that drawing can be deleted while being edited', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.clickDeleteDrawingButton(0);
        deleteDrawingPopUpPage.clickYesOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    });

    it('ensure that changes are saved in estimate after drawing is deleted', () => {
        navigateToEstimatesPageFromDrawingPage();
        estimatesPage.clickOnEstimate(estimateName);
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    });

    
});