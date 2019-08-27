import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { DrawingsPage } from '../pages/drawings.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('Redirect to takeoff - Refreshing drawing page while conversion is in progress test:', () => {
    const drawingsPage = new DrawingsPage();

    const estimateName = generateUniqueName('RefreshingDrawingPage-ConversionInProgress-Test');

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });
    it('Test 1 - ensure that when a drawing page is refreshed while drawing conversion is in prgress does not redirect to takeoff page', async() => {

        drawingsPage.uploadSingleFile('E4.05 Roof Level Power Plan');
        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);

        await browser.refresh();

        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });

    it('Test 2 - ensure that when on the drawings page that has a drawing is refreshed it does not redirect to takeoff page', async () => {
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await browser.refresh();
        
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });
})