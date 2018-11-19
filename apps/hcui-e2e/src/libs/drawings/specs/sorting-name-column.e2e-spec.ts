import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util'
import { browser } from 'protractor';

describe('Sort Name column', ()=>{
    const navigationHelperUtil = new NavigationHelperUtil();
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage();

    beforeAll(()=>{
        navigationHelperUtil.logInIfUserIsNotAlreadyLoggedInAndNavigateToEstimatesPage();
    })

    beforeEach(()=>{
        createViewDeleteEstimatesHelperUtil.createEstimateFromEstimatesPage('Sort Name Column Tests');
        drawingsPage.uploadMultipleFiles('E1.1 - Trimble WCO.pdf','E2.1 - Trimble WCO.pdf');
    })

    afterEach(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Sort Name Column Tests');
    });

    it('in ascending order and ensure that files are displayed in ascending order in drawing list', async ()=> {
        drawingsPage.displayColumnsInAscendingOrder();
        expect(drawingsPage.sortingUpArrow.isDisplayed()); 
        await browser.sleep(1000);
        const gridText: string[][] = await drawingsPage.getCellValues();
        expect(gridText[0][1]).toBe('E1.1 - Trimble WCO.pdf');  
        expect(gridText[1][1]).toBe('E2.1 - Trimble WCO.pdf');
    });

    it('in descending order and ensure that files are displayed in descending order in drawing list', async ()=> {
        drawingsPage.displayColumnsInDescendingOrder();
        expect(drawingsPage.sortingDownArrow.isDisplayed());
        await browser.sleep(1000);
        const gridText: string[][] = await drawingsPage.getCellValues();  
        expect(gridText[0][1]).toBe('E2.1 - Trimble WCO.pdf');  
        expect(gridText[1][1]).toBe('E1.1 - Trimble WCO.pdf');
    });
})