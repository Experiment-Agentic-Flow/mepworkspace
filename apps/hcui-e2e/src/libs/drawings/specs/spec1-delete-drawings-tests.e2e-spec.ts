import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates  } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

describe('Delete drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
    const takeoffPage = new TakeoffPage();

    const estimateName = generateUniqueName('Delete Drawings');

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await drawingsPage.uploadMultipleFiles('E2.1 - Trimble WCO.pdf', 'E1.1 - Trimble WCO.pdf');
        done();
    });

    afterAll(() => {
    });

    it('Test 1 - ensure that delete drawing can be canceled by clicking No', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickCancelDrawing();
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
    });

    it('Test 2 - ensure that drawing is deleted and drawing list is refreshed', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
    });

    it('Test 3 - ensure that drawing can be deleted while being edited', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clickDeleteDrawingButton(0);
        await drawingsPage.clickDeleteDrawingButton(0);
        
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    });

    it('Test 4 - ensure that changes are saved in estimate after drawing is deleted', async () => {
        await drawingsPage.clickBackToEstimatesButton();
        await estimatesPage.clickOnEstimate(estimateName);
        
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
        await drawingsPage.clickBackToEstimatesButton();
    });    
});