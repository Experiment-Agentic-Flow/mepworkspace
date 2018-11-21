import { browser } from 'protractor';
import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util'

describe('Next Select System Button Tests', ()=>{
    const navigationHelperUtil = new NavigationHelperUtil();
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage();

    beforeAll(()=>{
        navigationHelperUtil.logInIfUserIsNotAlreadyLoggedInAndNavigateToEstimatesPage();
        createViewDeleteEstimatesHelperUtil.createEstimateFromEstimatesPage('Next: Select Syetsm Tests');
    })

    afterAll(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Next: Select Syetsm Tests');
    });

    it('ensure that button is not clickable when no files are uploaded', ()=> {
        drawingsPage.checkIfButtonIsClickable().then((result)=>{
            expect(result).toBe(false);
        })
    });

    it('ensure correct background color is displayed for the button when no files are uploaded', ()=> {
           expect(drawingsPage.nextSelectSystemsButton.getCssValue('background-color')).toBe('rgba(25, 124, 182, 1)');
    });

    it('ensure correct background color is displayed for the button wehn a file is uploaded', ()=> {
        drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        expect(drawingsPage.nextSelectSystemsButton.getCssValue('background-color')).toBe('rgba(25, 124, 182, 1)');
    });

    it('ensure that button is clickable when a file is uploaded and correct url is displayed when button is clicked', ()=> {
        drawingsPage.checkIfButtonIsClickable().then((result)=>{
            expect(result).toBe(true);
        })
        expect(browser.getCurrentUrl()).toEqual("http://localhost:4200/material");
    });
})