import { browser, ExpectedConditions } from 'protractor';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadSingleFile, uploadFilesOneByOne } from '../utils/upload-helper.util';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';

const dateFormat = require('dateformat');

describe('RedirectToTakeoff-RefreshingDrawingPage-ConversionInProgress-Test:', ()=>{
    const indexPage = new HoneycombIndexPage();
    const drawingsPage = new DrawingsPage();

    const estimateName = 'RefreshingDrawingPage-ConversionInProgress-Test'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    
    beforeAll(()=>{
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        //uploadFilesOneByOne('E4.04 Level4 Power Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that when a drawing page is refreshed while drawing conversion is in prgress does not redirect to takeoff page', (done)=> {
        browser.waitForAngularEnabled(false);
        uploadSingleFile('E4.05 Roof Level Power Plan');
        browser.wait(ExpectedConditions.presenceOf(drawingsPage.disabledListItem),10000).then(() => {
            browser.refresh();
            done();
        });
        browser.sleep(5000);
        expect(browser.getCurrentUrl()).toContain(browser.baseUrl + '/drawings');
    });
})