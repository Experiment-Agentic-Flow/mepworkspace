import { browser } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('Redirect to takeoff - Refreshing drawing page with uploaded file test:', () => {
    const secondaryNavigationPage = new SecondaryNavigationPage();

    const estimateName = generateUniqueName('RefreshingDrawingPage-WithUploadedFile-Test');

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that when the drawings page that has a drawing is refreshed it does not redirect to takeoff page', () => {
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        browser.refresh(25000);
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });
})