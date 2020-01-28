import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Direct Labor Crew Rate Switch Use', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const closeoutHelper = new CloseoutHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        await hcui_navigationHelperUtil.navigateToCreateEstimate();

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

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should have a new Direct Labor Blended Rate Foreman Quantity = 123',
        async () => {

            await closeoutHelper.closeoutLaborDirectLaborCrewRateSwitchUse();

            expect(await closeoutHelper.verifyCloseoutLaborDirectLaborCrewRateSwitchUse()).toBe('123');
             
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {

                let application = 'hcui-e2e';

                let folder = 'specs';
                
                let specName = 'closeout-labor-direct-labor-crew-rate-switch-use.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});