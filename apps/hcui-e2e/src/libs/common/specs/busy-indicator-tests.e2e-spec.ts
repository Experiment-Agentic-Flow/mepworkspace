import { browser } from 'protractor';
import { createNewEstimate, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { generateUniqueName } from '../utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { BusyIndicatorPage } from '../pages/busy-indicator.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilExpression } from '../utils/browser-wait-helper.util';


describe('BusyIndicatorTests :', () => {
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const takeoffPage = new TakeoffPage();
    const busyIndicator = new BusyIndicatorPage();
    const estimateName = generateUniqueName('BusyIndicatorTests');

    beforeAll(async (done) => {
        // This test requires wait for angular to be false otherwise we will not be able to evaluate if the busy indicator is being shown.
        // The reasoning here being that with waitForAngularEnabled enabled the browser will queue the operation to look for the busy indicator
        // but will not actually evalulate until background operations i.e loading of data has completed at which point we will be past the point.
        await browser.waitForAngularEnabled(false); 
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    
    it('Test 1 - ensure that busy indicator is displayed when navigating back to estimates from drawings', async () => {
        await drawingsPage.clickBackToEstimatesLink(false);
        expect(busyIndicator.isBusy()).toBe(true);
    });

    it('Test 2 - ensure that busy indicator is displayed when opening an empty estimate', async () => {
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));
        await estimatesPage.clickOnEstimate(estimateName, false);
        expect(busyIndicator.isBusy()).toBe(true);
    });

    it('Test 3 - ensure that busy indicator is displayed when navigating to drawings page from takeoff page', async () => {
        await takeoffPage.hasPageLoaded();
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink(false);

        expect(busyIndicator.isBusy()).toBe(true);
    });

    it('Test 4 - ensure that busy indicator is displayed when navigating back to estimates from the drawings page when a drawing exists', async () => {
        await drawingsPage.hasPageLoaded();
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.clickBackToEstimatesLink(false);
        
        expect(busyIndicator.isBusy()).toBe(true);
    });

    it('Test 5 - ensure that busy indicator is displayed when opening an estimate with drawings', async () => {
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));
        await estimatesPage.clickOnEstimate(estimateName, false);
        expect(busyIndicator.isBusy()).toBe(true);
    });
})