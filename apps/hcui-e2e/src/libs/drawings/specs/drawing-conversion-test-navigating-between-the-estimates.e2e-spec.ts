import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { uploadSingleFile } from '../utils/upload-helper.util';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';

const dateFormat = require('dateformat');

describe('Drawing conversion - Estimates navigation tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName1 = 'DrawingConversionEstimate1' + '-' + dateFormat(Date(), "ddmmyyyy").toString();
    const estimateName2 = 'DrawingConversionEstimate2' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName1,estimateName2);
    });

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - drawing conversion should finish after navigating between the estimates', async() => {
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.05 Roof Level Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 15000);
        
        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.clickOnEstimate(estimateName1);
        browserWaitUntilElementIsClickable(secondaryNavigationPage.estimateLink,10000);

        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.clickOnEstimate(estimateName2);
        browserWaitUntilElementIsClickable(secondaryNavigationPage.estimateLink,10000);

        await browser.wait(ExpectedConditions.stalenessOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);

        expect(true).toBe(true, 'Drawing conversion indicator is not present');

        browser.waitForAngularEnabled(true);
    });
});