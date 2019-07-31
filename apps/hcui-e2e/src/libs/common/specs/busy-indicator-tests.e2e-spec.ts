import { browser } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadMultipleFiles } from '../../drawings/utils/upload-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';
import { generateUniqueName } from '../utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';

describe('BusyIndicatorOnEstimatePageTests :', () => {
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('BusyIndicatorTests');
    const takeoffPage = new TakeoffPage();

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that when navigating back to estimates from drawings page with no drawings, busy indicator is displayed', async () => {
        await drawingsPage.clickBackToEstimatesButton();
        
        await expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });

    it('Test 2 - ensure that when an empty estimate is opened busy indicator is displayed', async () => {
        await estimatesPage.clickOnEstimate(estimateName);
        await expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });

    it('Test 3 - ensure that busy indicator is displayed when navigating back to estimates from drawings page with couple of drawings',async () => { 
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        await uploadMultipleFiles(2, '4PagePDF.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
        await drawingsPage.clickBackToEstimatesButton();
        await expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });

    it('Test 4 - ensure that busy indicator is displayed when estimate with drawings is opened', async () => {
        await estimatesPage.clickOnEstimate(estimateName);
        await expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });

    it('Test 5 - ensure that busy indicator is displayed when navigating to drawings page from takeoff page', async () => {
        await navigateToDrawingsPageFromTakeoffPage();
        await expect(drawingsPage.isBusyIndicatorDisplayedOnDrawingsPage()).toBe(true);
    });

    it('Test 6 - ensure that busy indicator is displayed when user is redirected to estimates page and while estimates are loading', async () => {
        await browser.get(browser.baseUrl);
        await expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });
})