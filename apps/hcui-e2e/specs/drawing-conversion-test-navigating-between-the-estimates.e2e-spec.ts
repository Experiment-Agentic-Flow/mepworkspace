import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { EstimatesPage } from '../../../common_e2e_files/pages/estimates/estimates.page';
import { uploadSingleFile } from '../../../common_e2e_files/utils/upload-helper.util';
import { browserWaitUntilElementIsClickable } from '../../../common_e2e_files/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../../common_e2e_files/pages/ui-common/secondary-navigation.page';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Drawing conversion - Estimates navigation tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName1 = generateUniqueName('DrawingConversionEstimate1');
    const estimateName2 = generateUniqueName('DrawingConversionEstimate2');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName1,estimateName2);
    });

    afterAll(() => {
        //deleteAllEstimates();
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