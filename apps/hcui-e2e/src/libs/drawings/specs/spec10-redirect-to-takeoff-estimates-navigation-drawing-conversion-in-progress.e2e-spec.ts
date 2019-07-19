import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { DrawingsPage } from '../pages/drawings.page';
import { uploadSingleFile } from '../utils/upload-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('Estimates navigation while conversion is in progress test', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('EstimatesNavigation-ConversionInProgress-Test');
    
    beforeAll(async (done)=>{
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that navigating away and to estimate while drawing conversion is in progress does not redirect to takeoff page', async(done)=>{
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.04 Level4 Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.disabledListItem),10000);

        drawingsPage.clickBackToEstimatesButton();
        await estimatesPage.clickOnEstimate(estimateName);

        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');

        browser.waitForAngularEnabled(true);
        done();
    })
})