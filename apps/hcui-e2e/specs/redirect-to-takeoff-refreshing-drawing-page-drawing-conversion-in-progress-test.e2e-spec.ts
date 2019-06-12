import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { uploadSingleFile } from '../../../common_e2e_files/utils/upload-helper.util';
import { HoneycombIndexPage } from '../../../common_e2e_files/pages/ui-common/honeycomb-index.page';
import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { SecondaryNavigationPage } from '../../../common_e2e_files/pages/ui-common/secondary-navigation.page';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Redirect to takeoff - Refreshing drawing page while conversion is in progress test:', () => {
    const indexPage = new HoneycombIndexPage();
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    const estimateName = generateUniqueName('RefreshingDrawingPage-ConversionInProgress-Test');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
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