import { browser } from 'protractor';
import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

describe('Next select system button tests', ()=>{
    
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('Next: Select Syetsm Tests');
    
    beforeAll(async (done)=>{
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - ensure that correct url is displayed when button is clicked - no files uploaded', async ()=> {
        await drawingsPage.clickSelectSystemButton();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl+'/picklist');
        await secondaryNavigationPage.clickDrawingsLink();
    });

    it('Test 2 - ensure that correct url is displayed when button is clicked when drawings list is not empty', async ()=> {
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        
        await drawingsPage.clickSelectSystemButton();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl+'/picklist');
        
        await secondaryNavigationPage.clickDrawingsLink();
    });
})