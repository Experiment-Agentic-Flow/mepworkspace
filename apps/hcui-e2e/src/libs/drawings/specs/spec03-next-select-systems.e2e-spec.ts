import { browser } from 'protractor';
import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec03 - Next select system button tests', ()=>{
    
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('Next: Select Syetsm Tests');
    
    beforeAll(async (done)=>{
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that correct url is displayed when button is clicked - no files uploaded', async ()=> {
        await drawingsPage.clickSelectSystemButton();
        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl+'/systems');
        await secondaryNavigationPage.clickDrawingsLink();
    });

    it('Test02 ensure that correct url is displayed when button is clicked when drawings list is not empty', async ()=> {
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        
        await drawingsPage.clickSelectSystemButton();
        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl+'/systems');
        
        await secondaryNavigationPage.clickDrawingsLink();
    });
})