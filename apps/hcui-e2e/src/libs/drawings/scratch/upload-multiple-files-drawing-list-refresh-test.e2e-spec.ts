import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/login.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util'

import { protractor } from 'protractor/built/ptor';
const path = require('path');
const dateFormat = require('dateformat');
const originalTimeout = jasmine.DEFAULT_TIMEOUT_INTERVAL;

describe('Upload multiple files and', ()=>{
    const pathToDrawings = '../../../../test-data/pdf-drawings/'

    beforeAll(()=>{
        const navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToEstimatePageAfterLogIn();
        navigationHelperUtil.navigateToDrawingsPageFromViewEstimatesPage('Upload Single File');
    })


    beforeEach(()=>{        
        const navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToDrawingsPageFromViewEstimatesPage('Upload Multiple Files');
    });

    afterEach(() => {
        const navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToEstimatePage();

        const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Multiple Files');
    });

    it('ensure that drawing list is refreshed and number of rows displayed and uploaded files details are correct', async () => {
        const now = new Date();
        const uploadedDate = dateFormat(now, "yyyy/mm/dd");
        
        const drawingsPage = new DrawingsPage();
        drawingsPage.uploadMultipleFiles('E1.1 - Trimble WCO.pdf','E1.1-rev1 - Trimble WCO.pdf'); 
        
        await browser.sleep(5000);
                  
        const gridText: string[][] = await drawingsPage.getCellValues();        

        expect(gridText.length).toBe(2);

        expect(gridText[0][1]).toContain('- Trimble WCO.pdf');                
        expect(gridText[0][4]).toEqual(uploadedDate);

        expect(gridText[1][1]).toContain('- Trimble WCO.pdf');
        expect(gridText[1][4]).toEqual(uploadedDate);
    }) 
})