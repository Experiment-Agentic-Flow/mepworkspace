import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Direct Labor Crew Rate Edit Values', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const closeoutHelper = new CloseoutHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigateToAddSystem();

    });
     
    afterEach(async () => {

        await browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
        });
            
    });

    afterAll(async () => {        

        //let hcui_navigationHelperUtil = await new HCUI_NavigationHelperUtil();

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should have a renamed Description for Foreman that is now Foreman New Name',
        async () => {
            
            // Create instance of CloseoutHelper page object
            //let closeoutHelper = await new CloseoutHelper();

            await closeoutHelper.closeoutLaborDirectLaborCrewRateEditValues();

            expect(await closeoutHelper.verifyCloseoutLaborDirectLaborCrewRateEditValues()).toBe('Foreman New Name');
             
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                //let retryHelper = new RetryHelper();
                let specName = 'closeout-labor-direct-labor-crew-rate-edit-values.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});