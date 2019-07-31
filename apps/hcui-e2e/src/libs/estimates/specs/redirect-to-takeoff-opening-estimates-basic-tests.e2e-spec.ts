import { browser } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../../drawings/utils/upload-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('RedirectToTakeoffPage-BasicTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('RedirectToTakeoffPage-BasicTests');
    
    beforeAll(async (done)=>{
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that when an empty estimate is opened it redirects to drawings page', async ()=> {
       await expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');
    });

    it('Test 2 - esnure that when an estimate with drawings is opened it redirects to takeoff page', async ()=>{
        await browser.waitForAngularEnabled(true);
        await uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        await drawingsPage.clickBackToEstimatesButton();
        await estimatesPage.clickOnEstimate(estimateName);
        await expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });
})