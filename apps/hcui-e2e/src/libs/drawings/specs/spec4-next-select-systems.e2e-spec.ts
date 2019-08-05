import { browser } from 'protractor';
import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

xdescribe('FAILING (intermittent) Next select system button tests', ()=>{
    
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('Next: Select Syetsm Tests');
    
    beforeAll(async (done)=>{
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
    });

    it('Test 1 - ensure that button is enabled when a file is uploaded', async ()=> {
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        
        await drawingsPage.clickSelectSystemButton();
        expect(browserWaitUntilUrlIs(browser.baseUrl +'/picklist', 5000)).toBeTruthy();
        
        await secondaryNavigationPage.clickDrawingsLink();
    });

    it('Test 2 - ensure that button is clickable when a file is deleted and list is empty', async ()=> {
        await drawingsPage.deleteDrawing(0);
        
        await drawingsPage.clickSelectSystemButton();
        expect(browserWaitUntilUrlIs(browser.baseUrl +'/picklist', 5000)).toBeTruthy();
        
        await secondaryNavigationPage.clickDrawingsLink();
    });

    it('Test 3 - ensure that button is clickable when a file is uploaded and correct url is displayed when button is clicked', async ()=> {
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO');
        
        await drawingsPage.clickSelectSystemButton();
        expect(browserWaitUntilUrlIs(browser.baseUrl +'/picklist', 5000)).toBeTruthy();
    });
})