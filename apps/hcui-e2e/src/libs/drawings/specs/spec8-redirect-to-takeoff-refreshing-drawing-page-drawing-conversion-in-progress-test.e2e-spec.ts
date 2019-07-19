import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadSingleFile } from '../utils/upload-helper.util';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('Redirect to takeoff - Refreshing drawing page while conversion is in progress test:', () => {
    const indexPage = new HoneycombIndexPage();
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    const estimateName = generateUniqueName('RefreshingDrawingPage-ConversionInProgress-Test');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that when a drawing page is refreshed while drawing conversion is in prgress does not redirect to takeoff page', async() => {
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.05 Roof Level Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.disabledListItem), 10000);

        browser.refresh(25000);

        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');

        browser.waitForAngularEnabled(true);
    });
})