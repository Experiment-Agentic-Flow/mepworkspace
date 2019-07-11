import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Direct Labor Calculations Hours Total', () => {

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

    it('Test01 should have a Total Hours = 454.160',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();

            closeoutHelper.closeoutLaborDirectLaborCalculationsHoursTotal();

            expect(closeoutHelper.verifyCloseoutLaborDirectLaborCalculationsHoursTotal()).toBe('454.160');
             
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                let retryHelper = new RetryHelper();
                let specName = 'closeout-labor-direct-labor-calculations-hours-total.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});