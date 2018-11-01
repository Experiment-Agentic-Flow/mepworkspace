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

describe('Upload single file and', ()=>{
    const pathToDrawings = '../../../../test-data/pdf-drawings/'
    const navigationHelperUtil = new NavigationHelperUtil();
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage();

    beforeAll(()=>{        
        navigationHelperUtil.navigateToEstimatePageAfterLogIn()
    })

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

    it('ensure that uploaded file details are correct', async ()=> {
        drawingsPage.uploadSingleFile('E1.1-rev1 - Trimble WCO.pdf');          
        await browser.sleep(1000); 
        const fileDetails = await drawingsPage.getFileDetails();  
        expect(fileDetails.replace(/\n/g,' ')).toMatch('E1.1-rev1 - Trimble WCO.pdf 400 kb Uploaded');  
    });

    it('ensure that drawing list is refreshed and uploaded file details and number of rows displayed are correct', async ()=> {
        drawingsPage.uploadSingleFile('E1.1-rev1 - Trimble WCO.pdf');
        await browser.sleep(1000);          
        const gridText: string[][] = await drawingsPage.getCellValues();
        expect(gridText.length).toBe(1);
        expect(gridText[0][1]).toBe('E1.1-rev1 - Trimble WCO.pdf');               
        expect(gridText[0][4]).toEqual(await drawingsPage.getCurrentDate());          
    }); 
})