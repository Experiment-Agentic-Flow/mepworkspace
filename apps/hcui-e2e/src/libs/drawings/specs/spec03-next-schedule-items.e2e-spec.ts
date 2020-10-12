import { browser } from 'protractor';
import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { login } from '../../authenticate/utils/login-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';
import { EstimateSetupPage } from '../../estimate-setup/pages/estimate-setup.page';

xdescribe('Spec03 - Next select schedule items tests', ()=>{
    
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateSetupPage = new EstimateSetupPage();
    const estimateName = generateUniqueName('Next: Select Schedule Items');
    
    beforeAll(async (done)=>{
        await login();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that correct url is displayed when button is clicked - no files uploaded', async ()=> {
        await drawingsPage.clickNextScheduleItemsButton();
        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl+'/estimate-setup/scheduleitems');
        await estimateSetupPage.clickDrawingsLink();
    });

    it('Test02 ensure that correct url is displayed when button is clicked when drawings list is not empty', async ()=> {
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        
        await drawingsPage.clickNextScheduleItemsButton();
        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl+'/estimate-setup/scheduleitems');
        
        await estimateSetupPage.clickDrawingsLink();
    });
})