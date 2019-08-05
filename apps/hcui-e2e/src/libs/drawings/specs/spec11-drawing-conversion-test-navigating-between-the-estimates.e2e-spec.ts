import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { browserWaitUntilElementIsClickable, browserWaitUntilUrlIs, browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';

xdescribe('FAILING (intermittent)  Drawing conversion - Estimates navigation tests', () => {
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

    afterAll(() => {
    });

    it('Test 1 - drawing conversion should finish after navigating between the estimates', async(done) => {

        drawingsPage.uploadSingleFile('E4.05 Roof Level Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 15000);
        
        await secondaryNavigationPage.clickEstimateLink();
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName1));
        await estimatesPage.clickOnEstimate(estimateName1);
        await browserWaitUntilElementIsClickable(secondaryNavigationPage.estimateLink,10000);

        await drawingsPage.clickBackToEstimatesLink();
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName2));
        await estimatesPage.clickOnEstimate(estimateName2);
        
        await browserWaitUntilElementIsClickable(takeoffPage.menuButton, 120000);
        await takeoffPage.menuButton.click();
        await takeoffPage.drawingsDropDownLink.click();

        await browserWaitUntilUrlIs(browser.baseUrl+'/drawings', 120000);
        await browserWaitUntilElementIsClickable(drawingsPage.getPreviewImageExpandIcon(0),50000);
        
        const drawingName = await drawingsPage.getDrawingName(0);

        expect(drawingName).toMatch('E4.05 Roof Level Power Plan');

        done();
    });
});