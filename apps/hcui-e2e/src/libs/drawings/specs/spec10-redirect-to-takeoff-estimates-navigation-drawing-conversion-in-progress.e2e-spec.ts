import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { DrawingsPage } from '../pages/drawings.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';

xdescribe('Estimates navigation while conversion is in progress test', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('EstimatesNavigation-ConversionInProgress-Test');
    
    beforeAll(async (done)=>{
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
    });

    
     it('Test 1 - ensure that navigating away to estimates while drawing conversion is in progress does not redirect to takeoff page', async ()=> {
        
         drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');

         await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);

         await drawingsPage.clickBackToEstimatesLink();
         await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));
         await estimatesPage.clickOnEstimate(estimateName);

         expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
     })
})