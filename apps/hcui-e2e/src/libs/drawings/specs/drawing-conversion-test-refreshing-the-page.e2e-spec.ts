import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { uploadSingleFile } from '../utils/upload-helper.util';
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';

const dateFormat = require('dateformat');

describe('Drawing Conversion Tests - Refresh Page', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = 'DrawingConversionRefreshPage1' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        uploadSingleFile('E4.05 Roof Level Power Plan');
        browserWaitUntilElementIsClickable(drawingsPage.getDrawingThumbnailElement(0),15000);
    });

    afterAll(() => {
        deleteEstimates(estimateName);
    });
 
    it('drawing conversion should finish after drawing page is refreshed', (done) => {
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.04 Level4 Power Plan');

        browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000).then(() => {
            browser.refresh();
            done();
        });

        browser.waitForAngularEnabled(true);
        browserWaitUntilUrlIs(browser.baseUrl + '/takeoff',5000);
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.isDisabledListItemDisplyed()).toBeFalsy();
    });
});