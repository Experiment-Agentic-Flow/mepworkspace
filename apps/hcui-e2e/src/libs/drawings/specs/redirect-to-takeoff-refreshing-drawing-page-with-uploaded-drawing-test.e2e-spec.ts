import { browser } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
import { browserWaitUntilElementIsClickable, browserWaitUntilUrlRedirectionIsComplete } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';

const dateFormat = require('dateformat');

describe('RedirectToTakeoff-RefreshingDrawingPage-WithUploadedFile-Test:', () => {
    const secondaryNavigationPage = new SecondaryNavigationPage();

    const estimateName = 'RefreshingDrawingPage-WithUploadedFile-Test' + '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that when the drawings page that has a drawing is refreshed it does not redirect to takeoff page', () => {
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        browser.refresh();
        browserWaitUntilUrlRedirectionIsComplete(25000);
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
    });
})