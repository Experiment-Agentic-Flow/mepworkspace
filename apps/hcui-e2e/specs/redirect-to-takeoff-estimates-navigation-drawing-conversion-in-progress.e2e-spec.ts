import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { EstimatesPage } from '../../../common_e2e_files/pages/estimates/estimates.page';
import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { uploadSingleFile } from '../../../common_e2e_files/utils/upload-helper.util';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Estimates navigation while conversion is in progress test', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('EstimatesNavigation-ConversionInProgress-Test');
    
    beforeAll(()=>{
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that navigating away and to estimate while drawing conversion is in progress does not redirect to takeoff page', async()=>{
        browser.waitForAngularEnabled(false);

        uploadSingleFile('E4.04 Level4 Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.disabledListItem),10000);

        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.clickOnEstimate(estimateName);

        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/drawings');

        browser.waitForAngularEnabled(true);
    })
})