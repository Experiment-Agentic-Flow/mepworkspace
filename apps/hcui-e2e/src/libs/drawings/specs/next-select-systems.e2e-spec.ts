import { browser, by, element, $, $$, protractor } from 'protractor';
import { LoginPage } from '../pages/login.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util'

describe('Next Select System Button Tests', ()=>{
    const pathToDrawings = '../../../../test-data/pdf-drawings/'
    const navigationHelperUtil = new NavigationHelperUtil();
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage();

    beforeAll(()=>{
        navigationHelperUtil.navigateToDrawingsPageFromViewEstimatesPage('Next: Select Syetsm Tests');
    })

    afterAll(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Next: Select Syetsm Tests');
    });

    it('ensure that button is disabled when no files are uploaded', ()=> {
        expect(drawingsPage.getClass()).toMatch("btn btn-primary disabled");
    });

    it('ensure that button is not clickable when no files are uploaded', ()=> {
        drawingsPage.nextSelectSystemsLink.click().then(()=>{
            console.log("Test Failed.Link is clickable when it should not");
        },()=>{}
        )
    });

    it('ensure correct background color is displayed for the button when no files are uploaded', ()=> {
        drawingsPage.getNextSelectSystemsButton().then((button)=>{
           expect(button.getCssValue('background-color')).toBe('rgba(0, 123, 255, 1)');
        })
    });

    it('ensure correct background color is displayed for the button wehn a file is uploaded', ()=> {
        drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        drawingsPage.getNextSelectSystemsButton().then((button)=>{
            expect(button.getCssValue('background-color')).toBe('rgba(25, 124, 182, 1)');
         })
    });

    it('ensure that button is clickable when a file is uploaded and correct url is displayed when button is clicked', ()=> {
        drawingsPage.nextSelectSystemsLink.click();
        expect(browser.getCurrentUrl()).toEqual("http://localhost:4200/material");
    });
})