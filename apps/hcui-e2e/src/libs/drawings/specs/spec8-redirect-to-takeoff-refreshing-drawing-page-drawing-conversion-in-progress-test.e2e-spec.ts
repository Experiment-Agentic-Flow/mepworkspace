import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';

xdescribe('Redirect to takeoff - Refreshing drawing page while conversion is in progress test:', () => {
    const drawingsPage = new DrawingsPage();

    const estimateName = generateUniqueName('RefreshingDrawingPage-ConversionInProgress-Test');

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
    });

    it('Test 1 - ensure that when a drawing page is refreshed while drawing conversion is in prgress does not redirect to takeoff page', async() => {

        drawingsPage.uploadSingleFile('E4.05 Roof Level Power Plan');
        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);

        await browser.refresh();

        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });
})