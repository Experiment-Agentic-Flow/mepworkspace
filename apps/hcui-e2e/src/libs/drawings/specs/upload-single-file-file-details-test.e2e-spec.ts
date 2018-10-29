import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/login.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.utils';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.utils'

import { protractor } from 'protractor/built/ptor';
const path = require('path');
var dateFormat = require('dateformat');
var originalTimeout = jasmine.DEFAULT_TIMEOUT_INTERVAL;

describe('Upload Files Tests', ()=>{
    const pathToDrawings = '../../../../test-data/pdf-drawings/'
    beforeEach(()=>{
        jasmine.DEFAULT_TIMEOUT_INTERVAL = 2500000;
        let navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToDrawingsPageFromViewEstimatesPage('Upload Single File');
    });

    afterEach(() => {
        jasmine.DEFAULT_TIMEOUT_INTERVAL = originalTimeout;
        browser.driver.sleep(5000);
        let navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToEstimatePage();

        let createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Single File');
    });

    it('should upload a single file and ensure that uploaded file details are correct', ()=> {
        const drawingsPage = new DrawingsPage();
        const fileToUpload = pathToDrawings + 'E1.1-rev1 - Trimble WCO.pdf';
        const absolutePath = path.resolve(__dirname, fileToUpload);
        element(by.css('input[type="file"]')).sendKeys(absolutePath);

        browser.sleep(5000);

        expect(drawingsPage.getFileDetails()).toContain('E1.1-rev1 - Trimble WCO.pdf');  
        expect(drawingsPage.getFileDetails()).toContain('400 kb');  
        expect(drawingsPage.getFileDetails()).toContain('Uploaded');
    });
})