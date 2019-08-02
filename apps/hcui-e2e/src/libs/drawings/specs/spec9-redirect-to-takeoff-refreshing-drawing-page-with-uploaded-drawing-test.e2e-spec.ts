import { browser } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { DrawingsPage } from '../pages/drawings.page';

describe('Redirect to takeoff - Refreshing drawing page with uploaded file test:', () => {
    const estimateName = generateUniqueName('RefreshingDrawingPage-WithUploadedFile-Test');
    const drawingsPage = new DrawingsPage();

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
    });

    it('Test 1 - ensure that when the drawings page that has a drawing is refreshed it does not redirect to takeoff page', () => {
        drawingsPage.uploadSingleFile('E4.05 Roof Level Power Plan.pdf');
        browser.refresh(25000);
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });
})