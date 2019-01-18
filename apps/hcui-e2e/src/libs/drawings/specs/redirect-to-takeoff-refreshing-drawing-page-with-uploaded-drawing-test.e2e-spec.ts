import { browser } from 'protractor';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne, uploadSingleFile } from '../utils/upload-helper.util';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';

const dateFormat = require('dateformat');

describe('RedirectToTakeoff-RefreshingDrawingPage-WithUploadedFile-Test:', ()=>{
    const indexPage = new HoneycombIndexPage();
    
    const estimateName = 'RefreshingDrawingPage-WithUploadedFile-Test'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    
    beforeAll(()=>{
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that when a drawing page with drawing is refreshed it does not redirect to takeoff page', ()=> {
       uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
       browser.refresh();
       browserWaitUntilElementIsClickable(indexPage.trimbleLogo,5000);
       expect(browser.getCurrentUrl()).toContain(browser.baseUrl + '/drawings');
    });
})