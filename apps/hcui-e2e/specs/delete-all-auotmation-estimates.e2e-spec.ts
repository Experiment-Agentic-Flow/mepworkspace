import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Delete all automation estimates', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToAllEstimatesPage();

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

    it('Test01 should delete all automation estimates',
        () => {
            
            let estimateHelper = new EstimateHelper();

            estimateHelper.deleteAllAuotmationEstimates();
            
            expect(estimateHelper.verifyDeleteAllAuotmationEstimates()).toBe(0);
             
    });

    let myReporter = {          
        specDone: function(result) {
    
            if (result.status === 'failed') {

                let retryHelper = new RetryHelper();
                let logonSpec = 'delete-all-auotmation-estimates.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(logonSpec);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});