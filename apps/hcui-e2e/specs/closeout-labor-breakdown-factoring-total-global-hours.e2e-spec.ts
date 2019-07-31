import { browser } from 'protractor/built';
import { CloseoutHelper } from '../specHelperFiles/closeout.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Closeout Labor Breakdown Factoring Total Global Hours', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
        let closeoutHelper = new CloseoutHelper();

        hcui_navigationHelperUtil.navigatToSystemWithoutDrawing();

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

    it('Test01 should have Total Global Hours = 4.360 on dev 3.780 on stage',
        () => {
            
            // Create instance of CloseoutHelper page object
            let closeoutHelper = new CloseoutHelper();

            closeoutHelper.closeoutLaborBreakdownFactoringTotalGlobalHours();

            expect(closeoutHelper.verifyCloseoutLaborBreakdownFactoringTotalGlobalHours()).toBe('3.780');
             
    });
    
    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {
                
                let retryHelper = new RetryHelper();
                let specName = 'closeout-labor-breakdown-factoring-total-global-hours.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);
        
});