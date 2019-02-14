import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadSingleFile } from '../utils/upload-helper.util';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { browserWaitUntilElementIsClickable, browserWaitUntilUrlIs, browserWaitUntilUrlRedirectionIsComplete } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';

const dateFormat = require('dateformat');

describe('RedirectToTakeoff-RefreshingDrawingPage-ConversionInProgress-Test:', () => {
    const indexPage = new HoneycombIndexPage();
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    const estimateName = 'RefreshingDrawingPage-ConversionInProgress-Test' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that when a drawing page is refreshed while drawing conversion is in prgress does not redirect to takeoff page', async() => {
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.05 Roof Level Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.disabledListItem), 10000);

        browser.refresh();

        browserWaitUntilUrlRedirectionIsComplete(25000);

        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');

        browser.waitForAngularEnabled(true);
    });
})