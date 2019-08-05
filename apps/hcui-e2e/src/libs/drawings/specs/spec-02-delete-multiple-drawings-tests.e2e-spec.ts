import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';

describe('Delete multiple drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();

    const estimateName = generateUniqueName('Delete Multiple Drawings');
    
    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO');
        await drawingsPage.uploadSingleFile('E3.1 - Trimble WCO');
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - ensure that multiple drawings can be deleted one by one', async () => {
        const numbeOfDrawings = await drawingsPage.getNumberOfDrawingsInTheList();
        const numberOfRows = numbeOfDrawings - 1;
        for (let i = numberOfRows; i >= 0; i--) {
            await drawingsPage.deleteDrawing(i);
            expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(i);
        }
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    })

    it('Test 2 - ensure that changes are saved in estimate after multiple drawings are deleted one by one', async () => {
        await drawingsPage.clickBackToEstimatesLink();
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));    
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    })
})