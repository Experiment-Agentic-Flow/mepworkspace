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
    const navigationHelperUtil = new NavigationHelperUtil();
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage();

    /*beforeAll(()=>{
        navigationHelperUtil.navigateToEstimatePageAfterLogIn();
    })*/

    beforeEach(()=>{
        navigationHelperUtil.navigateToDrawingsPageFromViewEstimatesPage('Upload Multiple Files');
    });

    afterEach(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Multiple Files');
    });

    it('ensure that uploaded file details are correct', async ()=> {
        drawingsPage.uploadMultipleFiles('E1.1 - Trimble WCO.pdf','E1.1-rev1 - Trimble WCO.pdf');
        const fileDetails = await drawingsPage.getFileDetails(0);
        expect(fileDetails.replace(/\n/g,' ')).toMatch('E1.1 - Trimble WCO.pdf 410 kb Uploaded'); 
    })

    it('ensure that drawing list is refreshed and number of rows displayed and uploaded files details are correct', async () => {
        drawingsPage.uploadMultipleFiles('E1.1 - Trimble WCO.pdf','E1.1-rev1 - Trimble WCO.pdf');
        await browser.sleep(20000);
        const gridText: string[][] = await drawingsPage.getCellValues();
        expect(gridText.length).toBe(2);
        expect(gridText[0][1]).toBe('E1.1 - Trimble WCO.pdf');                
        expect(gridText[0][4]).toEqual(await drawingsPage.getCurrentDate());
        expect(gridText[1][1]).toBe('E1.1-rev1 - Trimble WCO.pdf');
        expect(gridText[1][4]).toEqual(await drawingsPage.getCurrentDate());
    }) 
})