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

describe('Sort Name column', ()=>{
    const pathToDrawings = '../../../../test-data/pdf-drawings/'
    const navigationHelperUtil = new NavigationHelperUtil();
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage();

    /*beforeAll(()=>{
        navigationHelperUtil.navigateToEstimatePageAfterLogIn();
    })*/

    beforeEach(()=>{
        navigationHelperUtil.navigateToDrawingsPageFromViewEstimatesPage('Upload Multiple Files');
        browser.sleep(1000);
    });

    afterEach(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Multiple Files');
        browser.sleep(1000);
        navigationHelperUtil.navigateToEstimatePage();
    });

    it('in ascending order and ensure that files are displayed in ascending order in drawing list', async ()=> {
        drawingsPage.uploadMultipleFiles('E1.1 - Trimble WCO.pdf','E2.1 - Trimble WCO.pdf');

        drawingsPage.displayColumnsInAscendingOrder();
        await browser.sleep(500);
        expect(drawingsPage.sortingUpArrow.isDisplayed()); 

        await browser.sleep(2000); 
                   
        const gridText: string[][] = await drawingsPage.getCellValues();

        expect(gridText[0][1]).toBe('E1.1 - Trimble WCO.pdf');  
        expect(gridText[1][1]).toBe('E2.1 - Trimble WCO.pdf');
    });

    it('in descending order and ensure that files are displayed in descending order in drawing list', async ()=> {
        drawingsPage.uploadMultipleFiles('E1.1 - Trimble WCO.pdf','E2.1 - Trimble WCO.pdf');

        drawingsPage.displayColumnsInDescendingOrder();
        await browser.sleep(500);
        expect(drawingsPage.sortingDownArrow.isDisplayed());

        await browser.sleep(2000); 
                   
        const gridText: string[][] = await drawingsPage.getCellValues();
        
        expect(gridText[0][1]).toBe('E2.1 - Trimble WCO.pdf');  
        expect(gridText[1][1]).toBe('E1.1 - Trimble WCO.pdf');
    });
})