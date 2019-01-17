import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { uploadSingleFile } from '../utils/upload-helper.util';

const dateFormat = require('dateformat');

describe('Drawing Conversion Tests - Refresh Page', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = 'DrawingConversionRefreshPage1' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
    });

    afterAll(() => {
        deleteEstimates(estimateName);
    });
 
    it('drawing conversion should finish after drawing page is refreshed', (done) => {
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.04 Level4 Power Plan');

        browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000).then(() => {
            browser.refresh();
            browser.driver.sleep(2000);

            browser.wait(ExpectedConditions.stalenessOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000).then(() => {
                expect(true).toBe(true, 'Drawing conversion indicator is not present after page is refreshed');
                done();
            }, () => {
                expect(false).toBe(true, 'Drawing conversion indicator still present after page is refreshed');
                done();
            })
        });
    });
});