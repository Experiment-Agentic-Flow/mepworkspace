import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { DrawingsPage } from '../pages/drawings.page';
import { uploadSingleFile } from '../utils/upload-helper.util';
import { navigateToEstimatesPageFromDrawingPage } from '../utils/navigation-from-drawings-page-helper.util';
const dateFormat = require('dateformat');

describe('EstimatesNavigation-ConversionInProgress-Test:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = 'EstimatesNavigation-ConversionInProgress-Test'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    
    beforeAll(()=>{
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that navigating away and to estimate while drawing conversion is in progress does not redirect to takeoff page', (done)=>{
        browser.waitForAngularEnabled(false);
        uploadSingleFile('E4.04 Level4 Power Plan');
        browser.wait(ExpectedConditions.presenceOf(drawingsPage.disabledListItem),10000).then(()=>{
            browser.refresh();
            done();
        })
        navigateToEstimatesPageFromDrawingPage();
        estimatesPage.clickOnEstimate(estimateName);
        expect(browser.getCurrentUrl()).toContain(browser.baseUrl + '/drawings');
    })
})