import { browser } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { uploadFilesOneByOne } from '../../../common_e2e_files/utils/upload-helper.util';
import { EstimatesPage } from '../../../common_e2e_files/pages/estimates/estimates.page';
import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

const dateFormat = require('dateformat');

describe('RedirectToTakeoffPage-BasicTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('RedirectToTakeoffPage-BasicTests');
    
    beforeAll(()=>{
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that when an empty estimate is opened it redirects to drawings page', ()=> {
       expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });

    it('Test 2 - esnure that when an estimate with drawings is opened it redirects to takeoff page', ()=>{
        browser.waitForAngularEnabled(true);
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.clickOnEstimate(estimateName);
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });
})