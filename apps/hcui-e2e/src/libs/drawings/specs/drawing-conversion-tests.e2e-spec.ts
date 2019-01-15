import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { navigateToEstimatesPage, navigateToDrawingsPage } from '../../../app/utils/navigation-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { uploadSingleFile } from '../utils/upload-helper.util';

const dateFormat = require('dateformat');

describe('Drawing Conversion Tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName1 = 'DrawingConversion1' + '-' + dateFormat(Date(), "ddmmyyyy").toString();
    const estimateName2 = 'DrawingConversion2' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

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
            navigateToEstimatesPage();
            estimatesPage.clickOnEstimate(estimateName1);
            browser.sleep(2000);
            navigateToEstimatesPage();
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

    it('drawing conversion should finish after drawing page is refreshed', (done) => {
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.04 Level4 Power Plan');

        browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(1)), 10000).then(() => {
            browser.refresh();
            browser.get(browser.baseUrl + '/drawings');

            browser.wait(ExpectedConditions.stalenessOf(drawingsPage.getDrawingConvertingIndicatorElement(1)), 10000).then(() => {
                expect(true).toBe(true, 'Drawing conversion indicator is not present after page is refreshed');
                done();
            }, () => {
                expect(false).toBe(true, 'Drawing conversion indicator still present after page is refreshed');
                done();
            })
        });
    });
});