import { browser } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { uploadFilesOneByOne } from '../../../common_e2e_files/utils/upload-helper.util';
import { SecondaryNavigationPage } from '../../../common_e2e_files/pages/ui-common/secondary-navigation.page';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Redirect to takeoff - Refreshing drawing page with uploaded file test:', () => {
    const secondaryNavigationPage = new SecondaryNavigationPage();

    const estimateName = generateUniqueName('RefreshingDrawingPage-WithUploadedFile-Test');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that when the drawings page that has a drawing is refreshed it does not redirect to takeoff page', () => {
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        browser.refresh(25000);
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });
})