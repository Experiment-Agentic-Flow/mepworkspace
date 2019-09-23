import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate  } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';
import { browserWaitUntilExpression, browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';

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
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf')
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });
    
    it('Test 1 - ensure that delete drawing can be cancelled', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickCancelDrawing();
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(drawingsPage.getAllDrawingNames()).toContain('E1.1 - Trimble WCO');
        expect(drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');

    });

    it('Test 2 - ensure that drawing list is refreshed when drawing is deleted', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
        expect(drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');
    });

    it('Test 3 - ensure that changes are saved in estimate after drawing is deleted', async () => {
        await drawingsPage.clickBackToEstimatesLink();
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));
        await estimatesPage.clickOnEstimate(estimateName);
        await browserWaitUntilElementIsClickable(takeoffPage.navigateSummaryButton, 120000);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        await browserWaitUntilElementIsClickable(drawingsPage.selectSystemsButton, 120000);
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
        expect(drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');
    });    
});