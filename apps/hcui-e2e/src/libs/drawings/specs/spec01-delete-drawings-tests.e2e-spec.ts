import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate  } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { navigateToDrawingsPage } from '../../common/utils/navigation-helper.util';
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec01 - Delete drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
    const takeoffPage = new TakeoffPage();

    const estimateName = generateUniqueName('Delete Drawings');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf')
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });
    
    it('Test01 ensure that delete drawing can be cancelled', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickCancelDrawing();
        
        expect(await drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(await drawingsPage.getAllDrawingNames()).toContain('E1.1 - Trimble WCO');
        expect(await drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');

    });

    it('Test02 ensure that drawing list is refreshed when drawing is deleted', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        
        expect(await drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
        expect(await drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');
    });

    it('Test03 ensure that changes are saved in estimate after drawing is deleted', async () => {
        await drawingsPage.clickBackToEstimatesLink(estimateName);
        await estimatesPage.clickOnEstimate(estimateName);
        await browserWaitUntilElementIsClickable(takeoffPage.navigateSummaryButton, 120000);
        await navigateToDrawingsPage();
        await browserWaitUntilElementIsClickable(drawingsPage.selectSystemsButton, 120000);
        
        expect(await drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
        expect(await drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');
    });    
});