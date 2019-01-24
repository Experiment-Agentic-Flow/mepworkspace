import { browser } from 'protractor';
import { createNewEstimate, deleteEstimates } from '../utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../../drawings/utils/upload-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { navigateToEstimatesPageFromDrawingPage } from '../../drawings/utils/navigation-from-drawings-page-helper.util';

const dateFormat = require('dateformat');

describe('RedirectToTakeoffPage-BasicTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const estimateName = 'RedirectToTakeoffPage-BasicTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    
    beforeAll(()=>{
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that when an empty estimate is opened it redirects to drawings page', ()=> {
       expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });

    it('esnure that when an estimate with drawings is opened it redirects to takeoff page', ()=>{
        browser.waitForAngularEnabled(true);
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        navigateToEstimatesPageFromDrawingPage();
        estimatesPage.clickOnEstimate(estimateName);
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });
})