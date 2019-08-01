import { browser } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadSingleFile } from '../../drawings/utils/upload-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';

describe('RedirectToTakeoffPage-BasicTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('RedirectToTakeoffPage-BasicTests');
    
    beforeAll(async (done)=>{
        browser.waitForAngularEnabled(true);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
    });

    it('Test 1 - ensure that when an empty estimate is opened it redirects to drawings page', () => {
       expect(browser.getCurrentUrl()).toEqual(DrawingsPage.pageURL);
    });

    it('Test 2 - esnure that when an estimate with drawings is opened it redirects to takeoff page', () => {
        
        uploadSingleFile('E4.05 Roof Level Power Plan.pdf');
        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.clickOnEstimate(estimateName);

        expect(browser.getCurrentUrl()).toEqual(TakeoffPage.pageUrl);
    });
})