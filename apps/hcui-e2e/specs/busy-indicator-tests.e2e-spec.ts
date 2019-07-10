import { browser } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { uploadMultipleFiles } from '../../../common_e2e_files/utils/upload-helper.util';
import { EstimatesPage } from '../../../common_e2e_files/pages/estimates/estimates.page';
import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { navigateToDrawingsPageFromTakeoffPage } from '../../../common_e2e_files/utils/navigation-from-takeoff-page-helper.util';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('BusyIndicatorOnEstimatePageTests :', () => {
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('BusyIndicatorTests');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that when navigating back to estimates from drawings page with no drawings, busy indicator is displayed', () => {
        drawingsPage.clickBackToEstimatesButton();
        
        expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });

    it('Test 2 - ensure that when an empty estimate is opened busy indicator is displayed', () => {
        estimatesPage.clickOnEstimate(estimateName);
        expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });

    it('Test 3 - ensure that busy indicator is displayed when navigating back to estimates from drawings page with couple of drawings', () => {
        uploadMultipleFiles(2, '4PagePDF.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
        drawingsPage.clickBackToEstimatesButton();
        expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });

    it('Test 4 - ensure that busy indicator is displayed when estimate with drawings is opened', () => {
        estimatesPage.clickOnEstimate(estimateName);
        expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });

    it('Test 5 - ensure that busy indicator is displayed when navigating to drawings page from takeoff page', () => {
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.isBusyIndicatorDisplayedOnDrawingsPage()).toBe(true);
    });

    it('Test 6 - ensure that busy indicator is displayed when user is redirected to estimates page and while estimates are loading', () => {
        browser.get(browser.baseUrl);
        expect(estimatesPage.isBusyIndicatorDisplayedOnEstimatesPage()).toBe(true);
    });
})