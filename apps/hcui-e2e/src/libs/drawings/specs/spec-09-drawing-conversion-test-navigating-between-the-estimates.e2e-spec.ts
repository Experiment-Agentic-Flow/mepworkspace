import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { browserWaitUntilElementIsClickable, browserWaitUntilUrlIs, browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';

describe('FAILING INTERMITTENTLY (CONVERSION BUG) Drawing conversion - Estimates navigation tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName1 = generateUniqueName('DrawingConversionEstimate1');
    const estimateName2 = generateUniqueName('DrawingConversionEstimate2');

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName1,estimateName2);
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName1);
        await deleteEstimate(estimateName2);
        done();
    });

    it('Test 1 - drawing conversion should finish after navigating between the estimates', async () => {

        // Upload on estimate 2
        drawingsPage.uploadSingleFile('E4.05 Roof Level Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 15000);
        
        // Open estimate 1
        await secondaryNavigationPage.clickEstimateLink();
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName1));
        await estimatesPage.clickOnEstimate(estimateName1);
        await takeoffPage.hasPageLoaded();

        // Go back to Estimates
        await estimatesPage.navigate();

       // Open estimate 2
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName2));
        await estimatesPage.clickOnEstimate(estimateName2);
        
        // Go to drawings
        await browserWaitUntilElementIsClickable(takeoffPage.menuButton, 120000);
        await takeoffPage.menuButton.click();
        await takeoffPage.drawingsDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl+'/drawings', 120000);

        // Make sure drawing appears in the list
        await browserWaitUntilElementIsClickable(drawingsPage.getPreviewImageExpandIcon(0), 50000);
        const drawingName = await drawingsPage.getDrawingName(0);

        expect(drawingName).toMatch('E4.05 Roof Level Power Plan');
    });
});