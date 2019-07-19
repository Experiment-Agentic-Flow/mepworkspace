import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { uploadSingleFile } from '../utils/upload-helper.util';
import { browserWaitUntilElementIsClickable, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';

xdescribe('Drawing conversion - Estimates navigation tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName1 = generateUniqueName('DrawingConversionEstimate1');
    const estimateName2 = generateUniqueName('DrawingConversionEstimate2');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName1,estimateName2);
        done();
    });

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - drawing conversion should finish after navigating between the estimates', async(done) => {
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.05 Roof Level Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 15000);
        
        secondaryNavigationPage.clickEstimateLink();
        await estimatesPage.clickOnEstimate(estimateName1);
        browserWaitUntilElementIsClickable(secondaryNavigationPage.estimateLink,10000);

        drawingsPage.clickBackToEstimatesButton();
        await estimatesPage.clickOnEstimate(estimateName2);
        
        browserWaitUntilElementIsClickable(takeoffPage.menuButton, 120000);
        navigateToDrawingsPageFromTakeoffPage();

        browserWaitUntilUrlIs(browser.baseUrl+'/drawings', 120000);
        browserWaitUntilElementIsClickable(drawingsPage.getPreviewImageExpandIcon(0),50000);
        
        const drawingName = await drawingsPage.getDrawingName(0);

        expect(drawingName).toMatch('E4.05 Roof Level Power Plan');

        browser.waitForAngularEnabled(true);
        done();
    });
});