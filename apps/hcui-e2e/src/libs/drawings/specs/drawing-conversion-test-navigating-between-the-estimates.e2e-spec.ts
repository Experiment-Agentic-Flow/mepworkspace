import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { uploadSingleFile } from '../utils/upload-helper.util';
import { navigateToEstimatesPageFromDrawingPage } from '../utils/navigation-from-drawings-page-helper.util';

const dateFormat = require('dateformat');

describe('Drawing Conversion Tests - Navigation Tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName1 = 'DrawingConversionEstimate1' + '-' + dateFormat(Date(), "ddmmyyyy").toString();
    const estimateName2 = 'DrawingConversionEstimate2' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName1);
        createNewEstimate(estimateName2);
    });

    afterAll(() => {
        deleteEstimates(estimateName1);
        deleteEstimates(estimateName2);
    });

    it('drawing conversion should finish after navigating between the estimates', (done) => {
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.05 Roof Level Power Plan');

        browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000).then(() => {
            navigateToEstimatesPageFromDrawingPage();
            estimatesPage.clickOnEstimate(estimateName1);
            browser.sleep(2000);
            navigateToEstimatesPageFromDrawingPage();
            estimatesPage.clickOnEstimate(estimateName2);
            browser.sleep(2000);

            browser.wait(ExpectedConditions.stalenessOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000).then(() => {
                expect(true).toBe(true, 'Drawing conversion indicator is not present');
                done();
            }, () => {
                expect(false).toBe(true, 'Drawing conversion indicator still present');
                done();
            })
        });
    });
});