import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Direct Labor Crew Rate (Default Option)', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToCreateEstimate();

    });
     
    afterEach(() => {

        browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
        });
            
    });

    afterAll(() => {        

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should have a new Direct Labor Blended Rate Foreman Quantity = 123',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();

            closeoutHelper.closeoutLaborDirectLaborCrewRateDefaultOption();

            expect(closeoutHelper.verifyCloseoutLaborDirectLaborCrewRateDefaultOption()).toBe('123');
             
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                let retryHelper = new RetryHelper();
                let specName = 'closeout-labor-direct-labor-crew-rate-default-option.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});