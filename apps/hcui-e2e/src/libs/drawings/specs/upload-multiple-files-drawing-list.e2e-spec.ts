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
        navigationHelperUtil.navigateToDrawingsPageFromViewEstimatesPage('Upload Multiple Files');
    });

    afterEach(() => {
        jasmine.DEFAULT_TIMEOUT_INTERVAL = originalTimeout;
        browser.sleep(30000);
        let navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToEstimatePage();

        let createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Multiple Files');
    });

    it('should upload multiple files', async () => {
        const drawingsPage = new DrawingsPage();
        const fileToUpload1 = pathToDrawings + 'E1.1 - Trimble WCO.pdf';
        const absolutePath1 = path.resolve(__dirname, fileToUpload1);        
        const fileToUpload2 = pathToDrawings + 'E1.1-rev1 - Trimble WCO.pdf';
        const absolutePath2 = path.resolve(__dirname, fileToUpload2);
        element(by.css('input[type="file"]')).sendKeys(absolutePath1 + "\n" + absolutePath2);

        await browser.sleep(35000);  
                  
        const gridText: string[][] = await drawingsPage.getCellValues();
        expect(gridText.length).toBe(2);
        expect(gridText[0][1]).toBe('E1.1 - Trimble WCO.pdf');
        expect(gridText[1][1]).toBe('E1.1-rev1 - Trimble WCO.pdf');
    })
})