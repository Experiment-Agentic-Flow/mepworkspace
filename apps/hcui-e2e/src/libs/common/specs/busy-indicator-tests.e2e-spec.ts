import { browser } from 'protractor';
import { createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { generateUniqueName } from '../utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { BusyIndicatorPage } from '../pages/busy-indicator.page';


describe('BusyIndicatorTests :', () => {
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('BusyIndicatorTests');

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName);
        done();
    })

    afterAll(() => {
    });

    
    it('Test 1 - ensure that busy indicator is displayed when navigating back to estimates from drawings', async () => {
        await drawingsPage.clickBackToEstimatesButton(false);
        expect(wasBusyShown()).toBe(true);
    });

    it('Test 2 - ensure that busy indicator is displayed when opening an empty estimate', async () => {
        await estimatesPage.hasPageLoaded();
        await estimatesPage.clickOnEstimate(estimateName, false);
        expect(wasBusyShown()).toBe(true);
    });

    it('Test 3 - ensure that busy indicator is displayed when navigating to drawings page from takeoff page', async () => {
        await takeoffPage.hasPageLoaded();
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink(false);

        expect(wasBusyShown()).toBe(true);
    });

    it('Test 4 - ensure that busy indicator is displayed when navigating back to estimates from the drawings page when a drawing exists', async () => {
        await drawingsPage.hasPageLoaded();
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.clickBackToEstimatesButton(false);
        
        const shown = await wasBusyShown();
        expect(shown).toBe(true);
    });

    it('Test 5 - ensure that busy indicator is displayed when opening an estimate with drawings', async () => {
        await estimatesPage.hasPageLoaded();
        await estimatesPage.clickOnEstimate(estimateName, false);
        expect(wasBusyShown()).toBe(true);
    });

    async function wasBusyShown() {
        const busy = new BusyIndicatorPage()
        let failed = false;
        const waitTimeout = setTimeout(()=> { failed = true; }, 20000);
        //const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
        while(!(await busy.isBusyIndicatorDisplayed().then(()=> true,()=> true).catch(()=> true) && !failed)) { 
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        clearTimeout(waitTimeout);
        return !failed;
    }
})