import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/login.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util';
import { BrowserWaitHelperUtil } from '../utils/browser-wait-helper.util'

import { protractor } from 'protractor/built/ptor';
const path = require('path');
const dateFormat = require('dateformat');
const originalTimeout = jasmine.DEFAULT_TIMEOUT_INTERVAL;

describe('Rename a uploaded file and', ()=>{
    const pathToDrawings = '../../../../test-data/pdf-drawings/'
    const navigationHelperUtil = new NavigationHelperUtil();
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage();

    /*beforeAll(()=>{        
        navigationHelperUtil.navigateToEstimatePageAfterLogIn()
    })*/

    beforeEach(()=>{
        navigationHelperUtil.navigateToDrawingsPageFromViewEstimatesPage('Upload Single File');
        browser.sleep(1000);
    });

    afterEach(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Single File');
        browser.sleep(1000);
        navigationHelperUtil.navigateToEstimatePage();
    });

    it('ensure that drawing list is updated with the renamed file', async ()=> {
        drawingsPage.uploadSingleFile('E1.1-rev1 - Trimble WCO.pdf');          
        await browser.sleep(500); 
        drawingsPage.clickEditIconLink();

    });

})